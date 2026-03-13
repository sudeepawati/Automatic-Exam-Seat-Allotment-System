import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Users, ShieldCheck, UserPlus, LogIn } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center space-y-12">
      <div className="text-center max-w-3xl space-y-6 animate-fade-in">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-4">
          <GraduationCap className="h-12 w-12 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground">
          Automatic Exam Seat <br className="hidden sm:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
            Allotment System
          </span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
          A seamless, automated solution for generating exam room layouts, allocating seats, and managing faculty assignments with zero hassle.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl animate-fade-in stagger-1">
        <Card className="border-t-4 border-t-blue-400 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-blue-50 rounded-full">
              <Users className="h-8 w-8 text-blue-500" />
            </div>
            <h3 className="text-xl font-bold">Students</h3>
            <p className="text-sm text-muted-foreground flex-1">
              Register yourself and instantly view your allotted examination room and exact seat number.
            </p>
            <div className="w-full space-y-2 pt-4">
              <Link href="/register">
                <Button className="w-full" variant="outline">
                  <UserPlus className="w-4 h-4 mr-2" /> Register
                </Button>
              </Link>
              <Link href="/login/student">
                <Button className="w-full">
                  <LogIn className="w-4 h-4 mr-2" /> Login
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-indigo-400 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-indigo-50 rounded-full">
              <GraduationCap className="h-8 w-8 text-indigo-500" />
            </div>
            <h3 className="text-xl font-bold">Teachers</h3>
            <p className="text-sm text-muted-foreground flex-1">
              Login to view your assigned examination hall and the full roster of students in your room.
            </p>
            <div className="w-full pt-4 mt-auto">
              <Link href="/login/teacher">
                <Button className="w-full" variant="secondary">
                  <LogIn className="w-4 h-4 mr-2" /> Faculty Login
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-slate-800 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-slate-100 rounded-full">
              <ShieldCheck className="h-8 w-8 text-slate-700" />
            </div>
            <h3 className="text-xl font-bold">Administrator</h3>
            <p className="text-sm text-muted-foreground flex-1">
              Manage the entire system. Add teachers, view students, and execute the automated allotment algorithm.
            </p>
            <div className="w-full pt-4 mt-auto">
              <Link href="/login/admin">
                <Button className="w-full bg-slate-800 hover:bg-slate-900 text-white">
                  <ShieldCheck className="w-4 h-4 mr-2" /> Admin Login
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
