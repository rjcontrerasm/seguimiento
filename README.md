# Seguimiento OC/OS

Aplicación web para trazabilidad de órdenes de compra (OC) y órdenes de servicio (OS) del Estado peruano.

## Stack elegido
- Next.js 14 + TypeScript + Prisma + PostgreSQL + Tailwind CSS

## Funcionalidades implementadas
- Autenticación con credenciales y RBAC por rol (Admin, Operaciones, Comercial).
- CRUD base de órdenes con validación de unicidad (`type + number + year + entity`).
- Cambio de estados con reglas de transición y anulación con motivo obligatorio.
- Dashboard con KPIs y bandeja de alertas.
- Lista de órdenes con filtros/búsqueda.
- Detalle de orden con bloques de Datos, Entregables, Facturación, Bitácora y Auditoría.
- Auditoría por cambios (`AuditLog`) y comentarios/eventos (`Comment`).
- Reportes API: CSV de órdenes, próximas entregas y atrasadas.
- Seed inicial con usuarios demo, entidad y orden.
- Tests unitarios para reglas y validaciones.

## Instalación local
1. Clonar el repo e instalar dependencias:
```bash
npm install
```
2. Configurar variables de entorno:
```bash
cp .env.example .env
```
3. Ejecutar migraciones y generar cliente Prisma:
```bash
npm run prisma:generate
npm run prisma:migrate
```
4. Cargar datos demo:
```bash
npm run prisma:seed
```
5. Iniciar en desarrollo:
```bash
npm run dev
```

## Variables de entorno
Revisar `.env.example`.

## Usuarios demo
- admin@seguimiento.pe / Demo12345*
- operaciones@seguimiento.pe / Demo12345*
- comercial@seguimiento.pe / Demo12345*

## Despliegue
- Producción básica:
```bash
npm run build
npm run start
```
- Recomendado: desplegar en contenedor con PostgreSQL gestionado.

## Archivos y almacenamiento
- Carpeta local sugerida de archivos: `public/uploads`.
- Puede adaptarse a S3 compatible vía capa de servicio.
