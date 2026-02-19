# Project Context: Thesis Tracker Compare (TTC)

## 🎯 Objetivo del Proyecto
Transformar el sistema de un tracking administrativo a un motor de **Análisis Semántico y AI Researcher** para la gestión de tesis de maestría.

## 🛠️ Stack Técnico Específico (Override)
- **Database**: Supabase (PostgreSQL) con extensión `pgvector` activada.
- **ORM**: Prisma.
- **IA Engine**: RAG (Retrieval-Augmented Generation) con embeddings de OpenAI.
- **Frontend**: Next.js (App Router) + Tailwind CSS.

## ⚠️ Reglas de Oro de Ingeniería (Prioridad Alta)
1. **Flujo de Vinculación**: Priorizar el uso de `enrollmentCode` (Código de Invitación) para emparejar docentes y alumnos.
2. **Estructura Dinámica**: Cada estudiante debe tener su propia instancia de capítulos (Clonación del template del docente).
3. **Gestión de Documentos**: Todo archivo subido debe pasar por un proceso de Ingesta -> Chunking -> Embedding antes de ser almacenado.
4. **Misión Crítica**: La comparación semántica debe arrojar un `confidence_score` basado en similitud de coseno.

## 🎨 UI & UX Context
- Usar **Radar Charts** para comparar originalidad.
- Logs de procesamiento en tiempo real con estética de terminal (**Fira Code**).
- Status de indexación: `PENDING`, `PROCESSING`, `INDEXED`.