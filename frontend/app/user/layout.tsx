import { MobileNavBar, SettingsSidebar } from "@/components/settings-sidebar";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { cookies as getCookies } from "next/headers";
import 'react-toastify/dist/ReactToastify.css'
import { getServerSideSession } from "@/actions/session";
import { Me } from "@/actions/user";



export default async function UserLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const cookieHeader = getCookies();
    const user = await Me(await getServerSideSession(cookieHeader))
    const isEmployee = user?.role === 'employee'
    const isAdmin = user?.role === 'admin'
    return (
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-8 mx-2 sm:mx-5 my-5  mt-10">
            <SettingsSidebar className="hidden lg:block" isEmployee={isEmployee} isAdmin={isAdmin} />
            <MobileNavBar isEmployee={isEmployee} isAdmin={isAdmin} />
            <main className="flex-1 justify-center flex w-full">
                {children}
            </main>
        </div>
    );
}
