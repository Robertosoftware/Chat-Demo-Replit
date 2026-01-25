import { useUsers, useCreateUser, useUpdateUser } from "@/hooks/use-users";
import { useUser } from "@/hooks/use-auth";
import { Layout } from "@/components/Layout";
import { useI18n } from "@/lib/i18n";
import { useLocation } from "wouter";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ProductType, UserRole, Language } from "@shared/schema";
import { Plus, Loader2, Edit2, Shield } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";

const userSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
  role: z.enum([UserRole.ADMIN, UserRole.USER]),
  language: z.enum([Language.EN, Language.NL, Language.SW, Language.DA]),
  allowedProducts: z.array(z.string()),
});

type UserForm = z.infer<typeof userSchema>;

export default function Admin() {
  const { data: currentUser } = useUser();
  const { data: users, isLoading } = useUsers();
  const { mutate: createUser, isPending: isCreating } = useCreateUser();
  const { mutate: updateUser } = useUpdateUser();
  const [location] = useLocation();
  const { t } = useI18n();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<number | null>(null);

  // Redirect if not admin
  if (currentUser && currentUser.role !== UserRole.ADMIN) {
    location !== "/" && window.location.replace("/"); // Simple redirect
    return null;
  }

  const form = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      role: UserRole.USER,
      language: Language.EN,
      allowedProducts: [],
    },
  });

  const onSubmit = (data: UserForm) => {
    if (editingUser) {
      updateUser({ id: editingUser, ...data }, {
        onSuccess: () => {
          setIsDialogOpen(false);
          setEditingUser(null);
          form.reset();
        }
      });
    } else {
      createUser(data, {
        onSuccess: () => {
          setIsDialogOpen(false);
          form.reset();
        }
      });
    }
  };

  const handleEdit = (user: any) => {
    setEditingUser(user.id);
    form.reset({
      username: user.username,
      password: "", // Don't fill password
      role: user.role as any,
      language: user.language as any,
      allowedProducts: user.allowedProducts as string[],
    });
    setIsDialogOpen(true);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">{t('admin_dashboard')}</h1>
            <p className="text-muted-foreground">Manage users and product access.</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              setEditingUser(null);
              form.reset();
            }
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-lg hover:shadow-primary/20">
                <Plus className="w-4 h-4" />
                {t('create_user')}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{editingUser ? "Edit User" : t('create_user')}</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-username">Username</Label>
                  <Input id="admin-username" {...form.register("username")} disabled={!!editingUser} />
                  {form.formState.errors.username && <p className="text-xs text-destructive">{form.formState.errors.username.message}</p>}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="admin-password">{editingUser ? "New Password (Optional)" : "Password"}</Label>
                  <Input id="admin-password" type="password" {...form.register("password")} />
                  {form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="admin-role">{t('role')}</Label>
                    <Controller
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger id="admin-role">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={UserRole.USER}>User</SelectItem>
                            <SelectItem value={UserRole.ADMIN}>Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="admin-language">Language</Label>
                    <Controller
                      control={form.control}
                      name="language"
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger id="admin-language">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={Language.EN}>English</SelectItem>
                            <SelectItem value={Language.NL}>Dutch</SelectItem>
                            <SelectItem value={Language.SW}>Swedish</SelectItem>
                            <SelectItem value={Language.DA}>Danish</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-3 border rounded-lg p-3">
                  <Label>{t('allowed_products')}</Label>
                  <Controller
                    control={form.control}
                    name="allowedProducts"
                    render={({ field }) => (
                      <div className="space-y-2">
                        {Object.values(ProductType).map((type) => (
                          <div key={type} className="flex items-center space-x-2">
                            <Checkbox 
                              id={type} 
                              checked={field.value.includes(type)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  field.onChange([...field.value, type]);
                                } else {
                                  field.onChange(field.value.filter(v => v !== type));
                                }
                              }}
                            />
                            <label htmlFor={type} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize cursor-pointer">
                              {type}
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  />
                  {form.formState.errors.allowedProducts && <p className="text-xs text-destructive">{form.formState.errors.allowedProducts.message}</p>}
                </div>

                <Button type="submit" className="w-full" disabled={isCreating}>
                  {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingUser ? "Update User" : "Create User")}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-card/30">
              <TableRow>
                <TableHead>{t('username')}</TableHead>
                <TableHead>{t('role')}</TableHead>
                <TableHead>Language</TableHead>
                <TableHead>{t('allowed_products')}</TableHead>
                <TableHead className="text-right">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading users...
                  </TableCell>
                </TableRow>
              ) : users?.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.username}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      {u.role === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                      {u.role}
                    </span>
                  </TableCell>
                  <TableCell className="uppercase text-xs font-semibold text-muted-foreground">{u.language}</TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {(u.allowedProducts as string[]).map(p => (
                        <span key={p} className="px-2 py-0.5 bg-accent text-accent-foreground text-xs rounded border border-accent capitalize">
                          {p}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(u)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}
