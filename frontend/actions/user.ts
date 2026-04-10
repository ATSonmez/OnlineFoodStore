import { AxiosError } from "axios";
import { handleUnauthorized, session } from "./session";


export async function UserSignup(email: string, username: string, password: string): Promise<boolean> {
    try {
        const response = await session.post('/signup', {
            email: email,
            username: username,
            password: password
        });
        console.log(response, 'signed up');
        return response.status === 201;
    } catch (error) {
        handleUnauthorized(error as AxiosError);
        console.log('error signing up', error);
        return false;
    }
}

export function UserLogin(email: string, password: string): Promise<boolean> {
    return session.post('/login', { email: email, password: password })
        .then((response) => {
            return response.status === 200;
        }).catch((error) => {
            handleUnauthorized(error as AxiosError);
            return false;
        });
}
export interface User {
    id?: string
    username?: string
    email?: string
    profile?: Profile,
    role?: string
    onboarded?: boolean
}

export interface Profile {
    first_name: string
    last_name: string
    phone_number: string
    dob: Date
    notification_phone_number: string
}
export function Me(customSession = session): Promise<User> {
    return customSession.get('/me')
        .then((response) => {
            return response.status === 200 ? response.data : false;
        }).catch((error) => {
            if (error.response && error.response.status === 401) {
                return {} as User;
            }
        });
}

export function OnboardUser(user: Profile): Promise<boolean> {
    return session.post('/onboard', user)
        .then((response) => {
            return response.status === 200;
        });
}

export function Logout(customSession = session): Promise<boolean> {
    return customSession.post('/logout')
        .then((response) => {
            return response.status === 200;
        });
}