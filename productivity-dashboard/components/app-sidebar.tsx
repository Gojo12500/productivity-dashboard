"use client"
import { BookOpen, Clock, Target, Heart, GraduationCap, Zap, Settings, HelpCircle } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

const data = {
  navMain: [
    {
      title: "Productivity Tools",
      items: [
        {
          title: "Journaling",
          url: "/dashboard/journaling",
          icon: BookOpen,
        },
        {
          title: "Pomodoro Timer",
          url: "/dashboard/pomodoro",
          icon: Clock,
        },
        {
          title: "Study Tracker",
          url: "/dashboard/study",
          icon: Target,
        },
        {
          title: "Health Tracker",
          url: "/dashboard/health",
          icon: Heart,
        },
        {
          title: "AI Tutor",
          url: "/dashboard/ai-tutor",
          icon: GraduationCap,
        },
      ],
    },
    {
      title: "Settings",
      items: [
        {
          title: "Preferences",
          url: "/dashboard/settings",
          icon: Settings,
        },
        {
          title: "Help & Support",
          url: "/dashboard/help",
          icon: HelpCircle,
        },
      ],
    },
  ],
}

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <Zap className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">ProductivityHub</span>
                  <span className="text-xs">Your personal dashboard</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {data.navMain.map((item) => (
          <SidebarGroup key={item.title}>
            <SidebarGroupLabel>{item.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {item.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <a href={item.url}>
                        <item.icon className="size-4" />
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
