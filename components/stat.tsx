// components/stat.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type StatProps = {
  label: string
  value: string | number
}

export function Stat({ label, value }: StatProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  )
}