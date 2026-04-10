"use client";

import React from 'react';
import { useFormik } from 'formik';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { OnboardUser, Profile } from '@/actions/user';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const userSchema = z.object({
    first_name: z.string().min(1, "First name is required"),
    last_name: z.string().min(1, "Last name is required"),
    phone_number: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Phone number must be in following format: +1234567890"),
    dob: z.string().min(1, { message: "Date of birth is required" }),
});

export default function OnboardingPage() {
    const formik = useFormik({
        initialValues: {
            first_name: '',
            last_name: '',
            phone_number: '',
            dob: new Date(),
            notification_number: ''
        },
        validate: (values) => {
            const errors: Record<string, string> = {};
            try {
                userSchema.parse(values);
            } catch (error) {
                if (error instanceof z.ZodError) {
                    error.errors.forEach((err) => {
                        errors[err.path[0] as string] = err.message;
                    });
                    return errors;
                }
                console.error('Unexpected error:', error);
                return {};
            }
        },
        onSubmit: async (values) => {
            try {
                const profileData = {
                    ...values,
                    dob: new Date(values.dob),
                    notification_phone_number: values.notification_number
                };
                const response = await OnboardUser(profileData as Profile);
                if (response) {
                    window.location.href = '/';
                }
            } catch (error) {
                console.error('Error during onboarding:', error);
            }
        },
    });

    return (
        <div className="min-h-screen bg-green-50 flex items-center justify-center px-4 sm:px-6 lg:px-8">
            <Card className="w-full max-w-lg shadow-lg">
                <CardHeader className="bg-green-600 text-white p-6 rounded-t-lg">
                    <CardTitle className="text-3xl font-bold text-center">Almost there...</CardTitle>
                    <CardDescription className="text-center mt-2 text-white">
                        Let's get you set up with a few more details.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={formik.handleSubmit} className="space-y-6">
                        <div className="flex gap-4">
                            <div className="space-y-2 flex-1">
                                <Label htmlFor="first_name">First Name</Label>
                                <Input
                                    id="first_name"
                                    type="text"
                                    placeholder="John"
                                    className={formik.touched.first_name && formik.errors.first_name ? 'border-red-500' : ''}
                                    {...formik.getFieldProps('first_name')}
                                />
                                {formik.touched.first_name && formik.errors.first_name ? (
                                    <div className="text-red-500 text-sm bg-red-100 p-2 rounded">
                                        {formik.errors.first_name}
                                    </div>
                                ) : null}
                            </div>
                            <div className="space-y-2 flex-1">
                                <Label htmlFor="last_name">Last Name</Label>
                                <Input
                                    id="last_name"
                                    type="text"
                                    placeholder="Doe"
                                    className={formik.touched.last_name && formik.errors.last_name ? 'border-red-500' : ''}
                                    {...formik.getFieldProps('last_name')}
                                />
                                {formik.touched.last_name && formik.errors.last_name ? (
                                    <div className="text-red-500 text-sm bg-red-100 p-2 rounded">
                                        {formik.errors.last_name}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone_number">Phone Number</Label>
                            <Input
                                id="phone_number"
                                type="tel"
                                placeholder="123-456-7890"
                                className={formik.touched.phone_number && formik.errors.phone_number ? 'border-red-500' : ''}
                                {...formik.getFieldProps('phone_number')}
                            />
                            {formik.touched.phone_number && formik.errors.phone_number ? (
                                <div className="text-red-500 text-sm bg-red-100 p-2 rounded">
                                    {formik.errors.phone_number}
                                </div>
                            ) : null}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dob">Date of Birth</Label>
                            <Input
                                id="dob"
                                type="date"
                                className={formik.touched.dob && typeof formik.errors.dob === 'string' ? 'border-red-500' : ''}
                                {...formik.getFieldProps('dob')}
                            />
                            {formik.touched.dob && typeof formik.errors.dob === 'string' ? (
                                <div className="text-red-500 text-sm bg-red-100 p-2 rounded">
                                    {formik.errors.dob}
                                </div>
                            ) : null}
                        </div>
                        <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white py-3">
                            Save Changes
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}