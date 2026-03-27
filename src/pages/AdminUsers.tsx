import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, ShieldCheck, ShieldAlert } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const AdminUsers = () => {
  const queryClient = useQueryClient();

  const { data: users = [] } = useQuery({
    queryKey: ["admin-all-users"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*, user_roles(role)");
      return data || [];
    },
  });

  const toggleFlag = useMutation({
    mutationFn: async ({ userId, flagged }: { userId: string; flagged: boolean }) => {
      const { error } = await supabase.from("profiles").update({ is_flagged: flagged }).eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-all-users"] });
      toast({ title: "User updated" });
    },
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="font-display text-3xl font-bold flex items-center gap-2">
          <Users className="h-8 w-8 text-primary" /> User Management
        </h1>
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-display">All Users ({users.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Trust Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user: any) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.full_name || "Unnamed"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">{user.user_roles?.[0]?.role || "unknown"}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${user.trust_score}%`,
                              backgroundColor: user.trust_score > 70 ? "hsl(152, 60%, 42%)" : user.trust_score > 40 ? "hsl(38, 92%, 50%)" : "hsl(0, 72%, 51%)",
                            }}
                          />
                        </div>
                        <span className="text-sm">{user.trust_score}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {user.is_flagged ? (
                        <Badge variant="destructive"><ShieldAlert className="h-3 w-3 mr-1" />Flagged</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-success/15 text-success border-success/30"><ShieldCheck className="h-3 w-3 mr-1" />Active</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleFlag.mutate({ userId: user.user_id, flagged: !user.is_flagged })}
                        className={user.is_flagged ? "text-success" : "text-danger"}
                      >
                        {user.is_flagged ? "Unflag" : "Flag"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminUsers;
