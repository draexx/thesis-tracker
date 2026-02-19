
"use server"

import { prisma as db } from "@/lib/prisma/client"
import { EstadoTesis } from "@prisma/client"

/**
 * Enrolls a student with a specific teacher using an enrollment code.
 * Cloning the teacher's Master Template thesis structure.
 * 
 * @param studentId The ID of the student user
 * @param enrollmentCode The unique code provided by the teacher
 */
export async function enrollStudent(studentId: string, enrollmentCode: string) {
    console.log(`[SYS_CORE] Starting enrollment process for student: ${studentId}`)

    // 1. Validate Teacher & Code
    const teacher = await db.user.findUnique({
        where: { enrollmentCode },
    })

    if (!teacher || teacher.rol !== 'ASESOR') {
        console.error(`[SYS_ERROR] Invalid enrollment code: ${enrollmentCode}`)
        throw new Error("Código de inscripción inválido o el usuario no es un asesor.")
    }

    console.log(`[SYS_CORE] Teacher identified: ${teacher.nombre} (${teacher.id})`)

    // 2. Locate Master Template
    const templateThesis = await db.tesis.findFirst({
        where: {
            asesorId: teacher.id,
            isTemplate: true
        },
        include: {
            capitulos: true
        }
    })

    // If no template fits, we could create a default one, but per requirements we clone.
    // If missing, we warn.
    if (!templateThesis) {
        console.warn(`[SYS_WARN] No Master Template found for advisor. Creating empty thesis.`)
    } else {
        console.log(`[CLONE_INIT] Found Master Template: "${templateThesis.titulo}" with ${templateThesis.capitulos.length} chapters.`)
    }

    // 3. Create Student Thesis & Clone Logic
    try {
        const newThesis = await db.$transaction(async (tx) => {
            // Create the Thesis
            const thesis = await tx.tesis.create({
                data: {
                    titulo: templateThesis ? `${templateThesis.titulo} (Copia)` : "Nueva Tesis",
                    estudianteId: studentId,
                    asesorId: teacher.id,
                    estado: EstadoTesis.EN_PROGRESO,
                    plantillaIndice: templateThesis?.plantillaIndice ?? {},
                    porcentajeGeneral: 0,
                }
            })

            // Clone Chapters if template exists
            if (templateThesis && templateThesis.capitulos.length > 0) {
                const chaptersData = templateThesis.capitulos.map(cap => ({
                    tesisId: thesis.id,
                    numeroCapitulo: cap.numeroCapitulo,
                    titulo: cap.titulo,
                    orden: cap.orden,
                    porcentajeCompletado: 0,
                    aprobadoPorAsesor: false
                }))

                await tx.capitulo.createMany({
                    data: chaptersData
                })
                console.log(`[CLONE_SUCCESS] Cloned ${chaptersData.length} chapters to New Thesis ID: ${thesis.id}`)
            }

            return thesis
        })

        console.log(`[SYS_SUCCESS] Student successfully enrolled. Thesis ID: ${newThesis.id}`)
        return { success: true, thesisId: newThesis.id }

    } catch (error: any) {
        console.error(`[SYS_CRITICAL] Enrollment failed: ${error.message}`)
        throw new Error(`Error al inscribir estudiante: ${error.message}`)
    }
}
