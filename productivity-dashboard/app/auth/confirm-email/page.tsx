import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Mail, CheckCircle, Clock } from "lucide-react"

export default function ConfirmEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="flex items-center justify-center w-12 h-12 bg-blue-600 rounded-lg">
              <Mail className="w-6 h-6 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Email Confirmation Required</CardTitle>
          <CardDescription>
            Please check your email and click the confirmation link to activate your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              <strong>Next steps:</strong>
              <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
                <li>Check your email inbox (and spam folder)</li>
                <li>Look for an email from ProductivityHub</li>
                <li>Click the confirmation link in the email</li>
                <li>Return here to sign in</li>
              </ol>
            </AlertDescription>
          </Alert>

          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Didn't receive the email?</strong> Try signing in with your credentials - you'll have the option
              to resend the confirmation email.
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter className="flex flex-col space-y-2">
          <Link href="/login" className="w-full">
            <Button className="w-full">Sign In</Button>
          </Link>
          <Link href="/signup" className="w-full">
            <Button variant="outline" className="w-full bg-transparent">
              Back to Sign Up
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
