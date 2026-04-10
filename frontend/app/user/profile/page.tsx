'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Me, User, OnboardUser, Profile } from '@/actions/user'



export default function ProfilePage() {
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('')
    const [dob, setDob] = useState<Date>()
    const [loading, setLoading] = useState(true)
    const [employeePhone, setEmployeePhone] = useState('')
    const [isEmployee, setIsEmployee] = useState(false)
    useEffect(() => {
        Me().then((user) => {
            console.log('loading profile', loading, user)
            if (user.profile) {
                setFirstName(user.profile.first_name)
                setLastName(user.profile.last_name)
                setPhoneNumber(user.profile.phone_number)
                setDob(user.profile.dob ? new Date(user.profile.dob) : undefined)
                setEmployeePhone(user.profile.notification_phone_number || '')
            }
            setIsEmployee(user.role === 'employee')
            setLoading(false)
        })
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const user = {
            first_name: firstName,
            last_name: lastName,
            phone_number: phoneNumber,
            dob: dob as Date,
            notification_phone_number: employeePhone
        }
        OnboardUser(user as Profile).then((success) => {
            if (success) {
                alert('Profile updated successfully!')
            } else {
                alert('Error updating profile')
            }
        })
    }

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>
    }

    return (
        <div className="flex items-center justify-center px-4 sm:px-6 lg:px-8 w-full">
            <Card className="w-full shadow-lg">
                <CardHeader className="border-b">
                    <CardTitle className="text-2xl font-bold">Your Profile</CardTitle>
                    <CardDescription>
                        Update your personal information
                    </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="firstName" className="text-sm font-medium">First Name</Label>
                                <Input
                                    id="firstName"
                                    type="text"
                                    placeholder="John"
                                    required
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    className="transition-all duration-200 focus:ring-2 focus:ring-green-500"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName" className="text-sm font-medium">Last Name</Label>
                                <Input
                                    id="lastName"
                                    type="text"
                                    placeholder="Doe"
                                    required
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    className="transition-all duration-200 focus:ring-2 focus:ring-green-500"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phoneNumber" className="text-sm font-medium">Phone Number</Label>
                            <Input
                                id="phoneNumber"
                                type="tel"
                                placeholder="123-456-7890"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                className="transition-all duration-200 focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dob" className="text-sm font-medium">Date of Birth</Label>
                            <Input
                                id="dob"
                                type="date"
                                value={dob?.toISOString().split('T')[0]}
                                onChange={(e) => setDob(new Date(e.target.value))}
                                className="transition-all duration-200 focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        {isEmployee && <div className="space-y-2">
                            <Label htmlFor="employeePhone" className="text-sm font-medium">Employee Notification Number</Label>
                            <Input
                                id="employeePhone"
                                type="tel"
                                placeholder="123-456-7890"
                                value={employeePhone}
                                onChange={(e) => setEmployeePhone(e.target.value)}
                                className="transition-all duration-200 focus:ring-2 focus:ring-green-500"
                            />
                        </div>}
                        <Button
                            type="submit"
                            className="w-full bg-green-600 hover:bg-green-700 transition-colors duration-200 py-2 rounded-lg shadow-sm"
                        >
                            Save Changes
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
