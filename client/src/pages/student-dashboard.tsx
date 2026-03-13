import { useStudentAllotment } from "@/hooks/use-student";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Ticket, DoorClosed, User, Eye } from "lucide-react";
import { useState } from "react";

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useStudentAllotment();
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Student Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome, {user?.name}. Check your exam seating arrangement below.</p>
      </div>

      {!showDetails ? (
        <Card className="border-t-4 border-t-primary shadow-md hover:shadow-xl transition-all max-w-md mx-auto">
          <CardContent className="pt-10 flex flex-col items-center text-center space-y-6 pb-10">
            <div className="p-5 bg-primary/10 rounded-full">
              <Eye className="w-12 h-12 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">View Allotted Seat and Room</h2>
              <p className="text-muted-foreground text-sm">Click to securely reveal your examination details for the upcoming test.</p>
            </div>
            <Button size="lg" onClick={() => setShowDetails(true)} className="px-8 py-6 text-lg font-semibold w-full mt-4">
              Reveal Details
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="animate-fade-in">
          {isLoading ? (
             <div className="py-12 flex justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
          ) : data?.room && data?.allotment ? (
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border">
              <div className="bg-slate-900 text-white p-6 md:p-8 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 opacity-10">
                  <Ticket className="w-64 h-64" />
                </div>
                <h2 className="text-3xl font-display font-bold relative z-10">Exam Admit Card</h2>
                <p className="text-slate-300 relative z-10 mt-1">Official Seating Allocation</p>
              </div>
              
              <div className="p-6 md:p-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Student Details */}
                  <div className="space-y-6">
                    <div className="flex items-start space-x-4">
                      <div className="p-3 bg-slate-100 rounded-lg">
                        <User className="w-6 h-6 text-slate-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Candidate Name</p>
                        <p className="text-xl font-bold text-foreground">{user?.name}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-4">
                      <div className="p-3 bg-slate-100 rounded-lg">
                        <Ticket className="w-6 h-6 text-slate-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Roll Number</p>
                        <p className="text-xl font-mono font-bold text-foreground">{user?.username}</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Exam Details */}
                  <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-100 space-y-6 relative">
                    <div className="flex items-start space-x-4">
                      <div className="p-3 bg-blue-100 rounded-lg">
                        <DoorClosed className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Allotted Room</p>
                        <p className="text-3xl font-bold text-slate-900">{data.room.name}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-4">
                      <div className="p-3 bg-indigo-100 rounded-lg">
                        <div className="w-6 h-6 flex items-center justify-center font-bold text-indigo-600">#</div>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">Seat Number</p>
                        <p className="text-4xl font-black text-indigo-900">{data.allotment.seatNumber}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-10 pt-6 border-t text-center text-sm text-muted-foreground">
                  Please carry your ID card. Maximum 15 students per room. Best of luck!
                </div>
              </div>
            </div>
          ) : (
            <Card className="border-dashed border-2 bg-slate-50 max-w-lg mx-auto">
               <CardContent className="pt-12 pb-12 flex flex-col items-center text-center">
                 <Ticket className="w-12 h-12 text-slate-300 mb-4" />
                 <h3 className="text-xl font-bold mb-2">Pending Allocation</h3>
                 <p className="text-muted-foreground">Your seat has not been allotted yet. Please check back later after the administration completes the process.</p>
               </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
