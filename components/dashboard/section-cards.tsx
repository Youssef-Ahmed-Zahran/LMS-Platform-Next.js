import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SpatialTiltCard } from "@/components/ui/spatial-tilt-card";
import {
  BookOpenIcon,
  ListVideoIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";
import { DashboardStats } from "@/app/data/admin/admin-get-dashboard-stats";

interface SectionCardsProps {
  stats: DashboardStats;
}

export function SectionCards({ stats }: SectionCardsProps) {
  const cards = [
    {
      label: "Total Signups",
      value: stats.totalSignups.toLocaleString(),
      description: "Registered users on the platform",
      icon: UsersIcon,
    },
    {
      label: "Total Customers",
      value: stats.totalCustomers.toLocaleString(),
      description: "Users who have enrolled in courses",
      icon: ShoppingCartIcon,
    },
    {
      label: "Total Courses",
      value: stats.totalCourses.toLocaleString(),
      description: "Published courses on the platform",
      icon: BookOpenIcon,
    },
    {
      label: "Total Lessons",
      value: stats.totalLessons.toLocaleString(),
      description: "Total learning content available",
      icon: ListVideoIcon,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {cards.map(({ label, value, description, icon: Icon }) => (
        <SpatialTiltCard key={label} maxTilt={4} className="rounded-2xl">
          <Card className="@container/card h-full rounded-2xl border-border/80 bg-gradient-to-br from-primary/6 via-card to-card shadow-sm hover:border-primary/40 transition-colors">
            <CardHeader>
              <CardDescription className="font-medium">{label}</CardDescription>
              <CardTitle className="font-display text-2xl font-bold tabular-nums @[250px]/card:text-3xl">
                {value}
              </CardTitle>
              <CardAction>
                <div className="size-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                  <Icon className="size-5" />
                </div>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1.5 text-xs">
              <p className="text-muted-foreground">{description}</p>
            </CardFooter>
          </Card>
        </SpatialTiltCard>
      ))}
    </div>
  );
}
