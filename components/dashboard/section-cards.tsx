import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      {cards.map(({ label, value, description, icon: Icon }) => (
        <Card key={label} className="@container/card">
          <CardHeader>
            <CardDescription>{label}</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {value}
            </CardTitle>
            <CardAction>
              <Icon className="size-6 text-muted-foreground" />
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <p className="text-muted-foreground">{description}</p>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
