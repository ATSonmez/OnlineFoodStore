"use client";
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils"
import { session } from "@/actions/session";
import { Logout } from "@/actions/user";

export function SettingsSidebar({ className, isEmployee, isAdmin }: { className?: string, isEmployee: boolean, isAdmin: boolean }) {
  const pathname = usePathname();
  const router = useRouter();

  const isActivePath = (path: string) => pathname.includes(path);
  return (
    <div className={cn("w-64 flex-shrink-0", className)}>
      <Card>
        <CardHeader>
          <CardTitle>Account Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <nav className="space-y-2">
            {['profile', 'addresses', 'orders'].map((item) => (
              <Button
                key={item}
                variant="ghost"
                className={`w-full justify-start ${isActivePath(item) ? 'text-[#2B5335] font-semibold' : ''}`}
                onClick={() => router.push(`/user/${item}`)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </Button>
            ))}
            {(isEmployee || isAdmin) && (
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => router.push('/user/stock-management')}
              >
                Employee
              </Button>
            )}
            {isAdmin && (
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => router.push('/user/admin')}
              >
                Admin
              </Button>
            )}
            <Button
              variant="ghost"
              className="flex-1 justify-center"
              onClick={() => {
                Logout(session).then(() => {
                  window.location.href = '/';
                });
              }}
            >
              Logout
            </Button>
          </nav>
        </CardContent>
      </Card>
    </div>
  )
}

export function MobileNavBar({ className, isEmployee, isAdmin }: { className?: string, isEmployee: boolean, isAdmin: boolean }) {
  const pathname = usePathname();
  const router = useRouter();

  const isActivePath = (path: string) => pathname.includes(path);
  return (
    <div className={cn("lg:hidden", className)}>
      <Card>
        <CardHeader>
          <CardTitle>Account Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <nav className="flex justify-around">
            {['profile', 'addresses', 'orders', 'preferences'].map((item) => (
              <Button
                key={item}
                variant="ghost"
                className={`flex-1 justify-center ${isActivePath(item) ? 'text-[#2B5335] font-semibold' : ''}`}
                onClick={() => router.push(`/user/${item}`)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </Button>
            ))}
            {isEmployee && (
              <Button
                variant="ghost"
                className="flex-1 justify-center"
                onClick={() => router.push('/stock-management')}
              >
                Employee
              </Button>
            )}
            {isAdmin && (
              <Button
                variant="ghost"
                className="flex-1 justify-center"
                onClick={() => router.push('/user/admin')}
              >
                Admin
              </Button>
            )}
            <Button
              variant="ghost"
              className="flex-1 justify-center"
              onClick={() => {
                Logout(session).then(() => {
                  window.location.href = '/';
                });
              }}
            >
              Logout
            </Button>
          </nav>
        </CardContent>
      </Card>
    </div>
  )
}