import { useTeacherRoom } from "@/hooks/use-teacher";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Loader2, DoorOpen, Users, Eye } from "lucide-react";
import { useState } from "react";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useTeacherRoom();
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Faculty Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back, {user?.name}. Manage your assigned examination hall.</p>
      </div>

      {!showDetails ? (
        <Card className="border-t-4 border-t-primary shadow-md">
          <CardContent className="pt-8 flex flex-col items-center justify-center text-center space-y-6 pb-8">
            <div className="p-4 bg-primary/10 rounded-full">
              <Eye className="w-12 h-12 text-primary" />
            </div>
            <div className="space-y-2 max-w-md">
              <h2 className="text-2xl font-bold">View Allotted Room</h2>
              <p className="text-muted-foreground">Click the button below to securely view your room assignment and the roster of students you are invigilating.</p>
            </div>
            <Button size="lg" onClick={() => setShowDetails(true)} className="px-8 py-6 text-lg font-semibold shadow-lg hover:shadow-xl transition-all">
              <DoorOpen className="w-5 h-5 mr-3" />
              Reveal Assignment
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {isLoading ? (
             <div className="py-12 flex justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
          ) : data?.room ? (
            <>
              <Card className="bg-primary/5 border-primary/20 shadow-sm">
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-white rounded-lg shadow-sm border">
                      <DoorOpen className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Assigned Room</p>
                      <h3 className="text-3xl font-bold text-primary">{data.room.name}</h3>
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Students</p>
                    <p className="text-2xl font-bold">{data.students.length}/15</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="w-5 h-5 mr-2" />
                    Student Roster
                  </CardTitle>
                  <CardDescription>Students assigned to {data.room.name}. You can only view students in your hall.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border overflow-hidden">
                    <Table>
                      <TableHeader className="bg-slate-50">
                        <TableRow>
                          <TableHead className="w-[100px] text-center font-bold">Seat No.</TableHead>
                          <TableHead>Roll Number</TableHead>
                          <TableHead>Student Name</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.students.length > 0 ? (
                          data.students.sort((a,b) => a.seatNumber - b.seatNumber).map((item) => (
                            <TableRow key={item.student.id}>
                              <TableCell className="text-center font-bold text-lg bg-slate-50/50 border-r">{item.seatNumber}</TableCell>
                              <TableCell className="font-mono">{item.student.username}</TableCell>
                              <TableCell className="font-medium">{item.student.name}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                              No students allotted to this room yet.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="border-dashed border-2 bg-slate-50">
               <CardContent className="pt-12 pb-12 flex flex-col items-center text-center">
                 <DoorOpen className="w-12 h-12 text-slate-300 mb-4" />
                 <h3 className="text-xl font-bold mb-2">No Assignment Yet</h3>
                 <p className="text-muted-foreground max-w-md">The administration has not run the allotment algorithm yet, or you have not been assigned to a room.</p>
               </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
