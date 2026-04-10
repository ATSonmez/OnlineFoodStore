import axios, { AxiosError } from 'axios';

export const session = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true,
});

export const getServerSideSession = async (cookies: any) => {
    return axios.create({
        baseURL: process.env.NEXT_PUBLIC_API_URL,
        withCredentials: true,
        headers: {
            Cookie: cookies,
        },
    });
}


export function handleUnauthorized(error: AxiosError): void {
    if (error.response && error.response.status === 401) {
        if (typeof window !== 'undefined') {
            window.location.href = '/authentication/signin';
        }
    }
    throw error;
}
