import { SigninPageComponent } from "@/components/signin-page";
import { Me } from "@/actions/user";
import { getServerSideSession } from "@/actions/session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export default async function Login() {
    const me = await Me(await getServerSideSession(cookies()));
    if (me.id && !me.onboarded) {
        console.log('redirecting to onboarding')
        redirect('/authentication/onboarding');
    } else if (me.id) {
        console.log('redirecting to home')
        redirect('/');
    }
    return <SigninPageComponent />;
}   
