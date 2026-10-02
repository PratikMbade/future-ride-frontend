import AwardProgramPage from '#/components/dashboard/pages/AwardProgramPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/award-program')({ component: AwardProgramPage })
