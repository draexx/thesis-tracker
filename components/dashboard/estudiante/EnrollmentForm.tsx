"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { enrollStudent } from "@/lib/actions/enrollment"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface EnrollmentFormProps {
    studentId: string
}

export function EnrollmentForm({ studentId }: EnrollmentFormProps) {
    const [code, setCode] = useState("")
    const [isPending, startTransition] = useTransition()
    const router = useRouter()
    const { toast } = useToast()

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        if (!code.trim()) return

        startTransition(async () => {
            try {
                const result = await enrollStudent(studentId, code)
                if (result.success) {
                    toast({
                        title: "¡Inscripción exitosa!",
                        description: "Tu tesis ha sido creada basándose en la plantilla del asesor.",
                    })
                    router.refresh()
                }
            } catch (error: any) {
                toast({
                    title: "Error de inscripción",
                    description: error.message || "No se pudo completar la inscripción.",
                    variant: "destructive"
                })
            }
        })
    }

    return (
        <Card className="w-full max-w-md mx-auto mt-6 border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20">
            <CardHeader>
                <CardTitle className="text-blue-900 dark:text-blue-100">Vincular con Asesor</CardTitle>
                <CardDescription>
                    Ingresa el código proporcionado por tu profesor para clonar la estructura del curso.
                </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="code">Código de Vinculación</Label>
                        <Input
                            id="code"
                            placeholder="Ej. T-123456"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            disabled={isPending}
                            className="bg-white dark:bg-slate-950"
                        />
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-3">
                    <Button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700"
                        disabled={isPending || !code.trim()}
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Vinculando...
                            </>
                        ) : (
                            "Unirse al Curso"
                        )}
                    </Button>
                    <div className="text-center text-xs text-muted-foreground">
                        ¿No tienes código?{" "}
                        <a href="/estudiante/onboarding" className="underline hover:text-blue-600">
                            Configurar manualmente
                        </a>
                    </div>
                </CardFooter>
            </form>
        </Card>
    )
}
