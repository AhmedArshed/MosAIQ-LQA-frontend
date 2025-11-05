"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Building2,
  Users,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Star,
} from "lucide-react";
import EmptyState from "@/components/empty-state";
import StaticNotice from "@/app/components/static-notice";
import QualityFrameworksTable from "@/components/quality/quality-frameworks-table";
import QualityLiveCalculator from "@/components/quality/quality-live-calculator";
import NewFrameworkModal from "@/components/quality/new-framework-modal";
import {
  Client,
  getClient,
  getClientUsers,
  createClientUser,
  ClientUser,
  updateClientUser,
  deleteClientUser,
  resendClientUserInvitation,
  bulkDeleteClientUsers,
  updateClient,
  UpdateClientPayload,
} from "@/services/clientService";
import { ConfirmationModal } from "@/components/clients/confirmation-modal";
import { getClientProjects } from "@/services/projectService";
import { toast } from "sonner";
import { DataTable } from "@/components/projects/enhanced-table/data-table";
import { columns as baseProjectColumns } from "@/components/projects/enhanced-table/columns";
import { UsersTable } from "@/components/users/users-table";
import { ClientHeader } from "@/components/client-header";
import { EditClientModal } from "@/components/clients/edit-client-modal";
import { ClientDate } from "@/components/ClientDate";
import type { User as AppUser } from "@/types/user.types";
import type { Framework } from "@/interfaces/quality";

export default function ClientDashboard() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;

  const [client, setClient] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState<ClientUser[]>([]);
  const [usersCount, setUsersCount] = useState(0);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [newFrameworkOpen, setNewFrameworkOpen] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserFullName, setNewUserFullName] = useState("");
  const [creatingUser, setCreatingUser] = useState(false);
  const [editUserOpen, setEditUserOpen] = useState(false);
  const [deleteUserOpen, setDeleteUserOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<ClientUser | null>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editClientOpen, setEditClientOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmBulkOpen, setConfirmBulkOpen] = useState(false);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<ClientUser | null>(
    null
  );
  const [pendingBulkIds, setPendingBulkIds] = useState<number[]>([]);

  const clientColumns = useMemo(() => {
    return (baseProjectColumns as any[]).filter(
      (c: any) => c.accessorKey !== "client.name"
    );
  }, []);

  const initialFrameworks = useMemo(
    () => [
      {
        id: 1,
        name: "Shopify 2025",
        summary: "Critical=25, Major=5, Minor=1; Pass ≥95%; MaxEPT=7",
        model: "Model A — % + EPT",
        normalization: "per 1,000 words",
        thresholds: { minPass: 95, maxEPT: 7 },
        status: "Active",
      },
      {
        id: 2,
        name: "MQM Default",
        summary: "EPT-only threshold; MaxEPT=10",
        model: "Model B — EPT only",
        normalization: "per 1,000 words",
        thresholds: { maxEPT: 10 },
        status: "Active",
      },
    ],
    []
  );

  const [frameworks, setFrameworks] = useState<Framework[]>(initialFrameworks);
  const [editFramework, setEditFramework] = useState<Framework | null>(null);

  // Live calculator state (demo)
  const [selectedFrameworkId, setSelectedFrameworkId] = useState<number | null>(
    initialFrameworks[0]?.id || null
  );
  const [minorCount, setMinorCount] = useState<number>(4);
  const [majorCount, setMajorCount] = useState<number>(2);
  const [criticalCount, setCriticalCount] = useState<number>(1);
  const [wordsCount, setWordsCount] = useState<number>(2500);
  const [segmentsCount, setSegmentsCount] = useState<number>(100);

  const selectedFramework = useMemo(() => {
    return (
      frameworks.find((f) => f.id === selectedFrameworkId) || frameworks[0]
    );
  }, [frameworks, selectedFrameworkId]);

  const normalizationN = useMemo(() => {
    return wordsCount > 0 ? Number((wordsCount / 1000).toFixed(2)) : 0;
  }, [wordsCount]);

  // Demo WEP formula (weights chosen for demo only)
  const wep = useMemo(() => {
    return minorCount * 5 + majorCount * 8 + criticalCount * 6;
  }, [minorCount, majorCount, criticalCount]);

  const ept = useMemo(() => {
    return normalizationN > 0 ? Number((wep / normalizationN).toFixed(2)) : 0;
  }, [wep, normalizationN]);

  const scorePercent = useMemo(() => {
    const P = Number(String(selectedFramework?.thresholds?.minPass || 0));
    const T = Number(selectedFramework?.thresholds?.maxEPT || 1);
    if (!T || T === 0) return 0;
    const val = 100 - ((100 - P) / T) * ept;
    return Number(val.toFixed(2));
  }, [selectedFramework, ept]);

  const passFail = useMemo(() => {
    const P = Number(String(selectedFramework?.thresholds?.minPass || 0));
    return scorePercent >= P ? "PASS" : "FAIL";
  }, [selectedFramework, scorePercent]);

  useEffect(() => {
    fetchClient();
  }, [clientId]);

  useEffect(() => {
    fetchClientProjects();
  }, [clientId, page, pageSize]);

  useEffect(() => {
    fetchClientUsers();
  }, [clientId]);

  const fetchClient = async () => {
    try {
      setIsLoading(true);
      const response = await getClient(parseInt(clientId));
      setClient(response.data);
    } catch (error) {
      toast.error("Failed to fetch client details");
      console.error("Error fetching client:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClientProjects = async () => {
    try {
      const response = await getClientProjects(parseInt(clientId));
      const list = response?.projects?.data || [];
      setProjects(list);
      setTotalItems(list.length);
    } catch (error) {
      toast.error("Failed to fetch client projects");
      console.error("Error fetching client projects:", error);
    }
  };

  const fetchClientUsers = async () => {
    try {
      setUsersLoading(true);
      const response = await getClientUsers(parseInt(clientId));
      setUsers((response?.results || []).filter((u) => u.is_active));
      setUsersCount(response?.count || 0);
    } catch (error) {
      toast.error("Failed to fetch client users");
      console.error("Error fetching client users:", error);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleCreateUser = async () => {
    try {
      setCreatingUser(true);
      await createClientUser(parseInt(clientId), {
        email: newUserEmail,
        full_name: newUserFullName,
        client: parseInt(clientId),
      });
      setAddUserOpen(false);
      setNewUserEmail("");
      setNewUserFullName("");
      await fetchClientUsers();
      toast.success("User added successfully");
    } catch (error: any) {
      const details =
        error?.details ||
        error?.response?.data?.details ||
        error?.payload?.details;
      const emailErrors = details?.email;
      const message =
        Array.isArray(emailErrors) && emailErrors.length > 0
          ? emailErrors[0]
          : error?.message || "Failed to add user";
      toast.error(message);
    } finally {
      setCreatingUser(false);
    }
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;
    try {
      setCreatingUser(true);
      await updateClientUser(parseInt(clientId), selectedUser.id, {
        full_name: newUserFullName || null,
      });
      setEditUserOpen(false);
      setSelectedUser(null);
      setNewUserEmail("");
      setNewUserFullName("");
      await fetchClientUsers();
      toast.success("User updated successfully");
    } catch (error: any) {
      toast.error(error?.message || "Failed to update user");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    try {
      setCreatingUser(true);
      await deleteClientUser(parseInt(clientId), selectedUser.id);
      setDeleteUserOpen(false);
      setSelectedUser(null);
      await fetchClientUsers();
      toast.success("User deleted successfully");
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete user");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleBack = () => {
    router.push("/clients");
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col bg-white">
        <ClientHeader client={null} onBack={handleBack} onAddUser={() => {}} />

        <main className="flex-1 p-4 overflow-auto bg-white">
          <div className="max-w-7xl mx-auto space-y-4">
            <div className="grid grid-cols-4 gap-3">
              {[...Array(4)].map((_, index) => (
                <Card
                  key={index}
                  className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <Skeleton className="h-7 w-7 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-20" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            <Skeleton className="h-96 w-full" />
          </div>
        </main>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex-1 flex flex-col bg-white">
        <ClientHeader client={null} onBack={handleBack} onAddUser={() => {}} />

        <main className="flex-1 p-4 overflow-auto bg-white">
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Client Not Found
            </h2>
            <p className="text-gray-600 mb-4">
              The client you're looking for doesn't exist.
            </p>
            <Button onClick={handleBack} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Clients
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      <ClientHeader
        client={client}
        onBack={handleBack}
        onAddUser={() => {
          setNewUserFullName("");
          setNewUserEmail("");
          setAddUserOpen(true);
        }}
        onEdit={() => setEditClientOpen(true)}
      />

      <main className="flex-1 p-6 overflow-auto bg-white">
        <div className="space-y-4">
          {/* Client Metadata - Card Grid */}
          <div className="grid grid-cols-4 gap-3">
            {client ? (
              <>
                {/* Client Name Card */}
                <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center">
                      <span className="material-icons-round text-blue-600 text-sm">
                        business
                      </span>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">
                        Client Name
                      </div>
                      <div className="text-lg font-semibold text-gray-900">
                        {client.name}
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Created Date Card */}
                <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-green-50 border border-green-100 flex items-center justify-center">
                      <span className="material-icons-round text-green-600 text-sm">
                        schedule
                      </span>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Created</div>
                      <ClientDate
                        date={client.created_at || ""}
                        format="short"
                        className="text-lg font-semibold text-gray-900"
                      />
                    </div>
                  </div>
                </Card>

                {/* Total Users Card */}
                <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-purple-50 border border-purple-100 flex items-center justify-center">
                      <span className="material-icons-round text-purple-600 text-sm">
                        people
                      </span>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">
                        Total Users
                      </div>
                      <div className="text-lg font-semibold text-gray-900">
                        {users.length}
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Total Projects Card */}
                <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center">
                      <span className="material-icons-round text-orange-600 text-sm">
                        folder
                      </span>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">
                        Total Projects
                      </div>
                      <div className="text-lg font-semibold text-gray-900">
                        {projects.length}
                      </div>
                    </div>
                  </div>
                </Card>
              </>
            ) : (
              // Loading skeleton for client metadata
              <>
                {[...Array(4)].map((_, index) => (
                  <Card
                    key={index}
                    className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <Skeleton className="h-7 w-7 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-20" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </Card>
                ))}
              </>
            )}
          </div>

          {/* Tabs Section */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            {/* Material-like Tabs */}
            <div className="border-b border-gray-200 mb-4">
              <TabsList className="-mb-px flex gap-6 bg-transparent p-0">
                <TabsTrigger
                  value="users"
                  className="relative -mb-px px-2 py-2 data-[state=active]:text-[#00ab7d] data-[state=active]:font-medium text-gray-600 hover:text-gray-900 rounded-none border-b-2 border-transparent data-[state=active]:border-[#00ab7d]"
                >
                  Users
                </TabsTrigger>
                <TabsTrigger
                  value="projects"
                  className="relative -mb-px px-2 py-2 data-[state=active]:text-[#00ab7d] data-[state=active]:font-medium text-gray-600 hover:text-gray-900 rounded-none border-b-2 border-transparent data-[state=active]:border-[#00ab7d]"
                >
                  Projects
                </TabsTrigger>

                {/*  */}
                <TabsTrigger
                  value="quality"
                  className="relative -mb-px px-2 py-2 data-[state=active]:text-[#00ab7d] data-[state=active]:font-medium text-gray-600 hover:text-gray-900 rounded-none border-b-2 border-transparent data-[state=active]:border-[#00ab7d]"
                >
                  Quality
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="users" className="space-y-4">
              <UsersTable
                users={users
                  .filter((u) => {
                    const q = userSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      (u.full_name || u.name || "").toLowerCase().includes(q) ||
                      (u.email || "").toLowerCase().includes(q)
                    );
                  })
                  .map(
                    (u) =>
                      ({
                        id: u.id,
                        email: u.email,
                        display_name: u.full_name || u.name || "",
                        first_name: "",
                        last_name: "",
                        role: "client",
                      } as unknown as AppUser)
                  )}
                onEdit={(appUser) => {
                  const u = users.find((x) => x.id === appUser.id);
                  if (u) {
                    setSelectedUser(u);
                    setNewUserFullName(u.full_name || u.name || "");
                    setNewUserEmail(u.email || "");
                    setEditUserOpen(true);
                  }
                }}
                onDelete={async (userId) => {
                  const u = users.find((x) => x.id === userId);
                  if (!u) return;
                  setPendingDeleteUser(u);
                  setConfirmDeleteOpen(true);
                }}
                isLoading={usersLoading}
                showRoleColumn={false}
                showFiltersToggle={true}
                onResendInvite={async (userId: number) => {
                  try {
                    await resendClientUserInvitation(userId);
                    toast.success("Invitation resent successfully");
                  } catch (e: any) {
                    toast.error(e?.message || "Failed to resend email");
                  }
                }}
                borderless
                suppressInternalModals
                onBulkDeleteRequest={async (ids: number[]) => {
                  if (ids.length === 0) return;
                  setPendingBulkIds(ids);
                  setConfirmBulkOpen(true);
                }}
              />

              {addUserOpen && (
                <div
                  className="fixed inset-0 bg-black/30 flex items-center justify-center z-50"
                  onClick={() => {
                    if (!creatingUser) {
                      setNewUserFullName("");
                      setNewUserEmail("");
                      setAddUserOpen(false);
                    }
                  }}
                >
                  <div
                    className="bg-white rounded-[14px] border border-gray-200 shadow p-4 w-full max-w-md"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Add Client User
                    </h3>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!creatingUser) handleCreateUser();
                      }}
                    >
                      <div className="space-y-3">
                        <div>
                          <label className="text-sm text-gray-700">
                            Full name *
                          </label>
                          <Input
                            value={newUserFullName}
                            onChange={(e) => setNewUserFullName(e.target.value)}
                            placeholder="Enter full name"
                            className="mt-1 h-9 rounded-md border-[#00ab7d]/30 focus:border-[#00ab7d] focus:outline-none focus:ring-2 focus:ring-[#00ab7d]"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-700">
                            Email Address *
                          </label>
                          <Input
                            value={newUserEmail}
                            onChange={(e) => setNewUserEmail(e.target.value)}
                            placeholder="Enter email address"
                            className="mt-1 h-9 rounded-md border-[#00ab7d]/30 focus:border-[#00ab7d] focus:outline-none focus:ring-2 focus:ring-[#00ab7d]"
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2 mt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setNewUserFullName("");
                            setNewUserEmail("");
                            setAddUserOpen(false);
                          }}
                          className="h-8"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={
                            !newUserEmail || !newUserFullName || creatingUser
                          }
                          className="h-8 bg-[#00ab7d] hover:bg-[#00ab7d]/90"
                        >
                          {creatingUser ? "Adding..." : "Add User"}
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {editUserOpen && selectedUser && (
                <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                  <div className="bg-white rounded-[14px] border border-gray-200 shadow p-4 w-full max-w-md">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Edit Client User
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm text-gray-700">
                          Full Name
                        </label>
                        <Input
                          value={newUserFullName}
                          onChange={(e) => setNewUserFullName(e.target.value)}
                          placeholder={
                            selectedUser.full_name || selectedUser.name || ""
                          }
                          className="mt-1 h-9 rounded-md border-[#00ab7d]/30 focus:border-[#00ab7d] focus:outline-none focus:ring-2 focus:ring-[#00ab7d]"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-700">
                          Email Address
                        </label>
                        <Input
                          value={selectedUser.email}
                          readOnly
                          className="mt-1 h-9 rounded-md border-[#00ab7d]/30 bg-gray-50 focus:border-transparent focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 mt-4">
                      <Button
                        variant="outline"
                        onClick={() => setEditUserOpen(false)}
                        className="h-8"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleUpdateUser}
                        disabled={creatingUser}
                        className="h-8 bg-[#00ab7d] hover:bg-[#00ab7d]/90"
                      >
                        {creatingUser ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Removed internal delete modal to avoid double modal experience; handled via confirm dialog */}
            </TabsContent>

            <TabsContent value="projects" className="space-y-4">
              {projects.length === 0 ? (
                <EmptyState
                  title="No Projects"
                  description="This client doesn't have any projects yet."
                />
              ) : (
                <div className="bg-white rounded-[14px] shadow">
                  <DataTable
                    columns={clientColumns as any}
                    data={projects as any}
                    totalItems={totalItems}
                    currentPage={page}
                    pageSize={pageSize}
                    onPaginationChange={(newPage, newPageSize) => {
                      setPage(newPage);
                      setPageSize(newPageSize);
                    }}
                    borderless
                  />
                </div>
              )}
            </TabsContent>

            <TabsContent value="quality" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Quality Frameworks
                </h2>
                <Button
                  onClick={() => setNewFrameworkOpen(true)}
                  className="h-9 bg-[#00ab7d] hover:bg-[#00ab7d]/90 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  New Framework
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-9">
                  {frameworks.length === 0 ? (
                    <EmptyState
                      title="Quality Section"
                      description="This is where quality-related information will be displayed."
                    />
                  ) : (
                    <div className="space-y-4">
                      <QualityFrameworksTable
                        frameworks={frameworks}
                        onSetDefault={(id: number) => {
                          setFrameworks((prev) => {
                            // mark selected as default and unset others
                            const updated = prev.map((p) => ({
                              ...p,
                              isDefault: p.id === id,
                            }));
                            // move the selected item to the front
                            const idx = updated.findIndex((x) => x.id === id);
                            if (idx <= 0) return updated;
                            const item = updated[idx];
                            const rest = updated.filter((_, i) => i !== idx);
                            return [item, ...rest];
                          });
                          // also set live calculator selection
                          setSelectedFrameworkId(id);
                          toast.success("Default framework updated");
                        }}
                        onDuplicate={(id: number) => {
                          setFrameworks((prev) => {
                            const idx = prev.findIndex((x) => x.id === id);
                            if (idx === -1) return prev;
                            const item = prev[idx];
                            const clone: Framework = {
                              ...item,
                              id: Date.now(),
                              name: `${item.name} (Copy)`,
                              isDefault: false,
                            };
                            const next = [
                              ...prev.slice(0, idx + 1),
                              clone,
                              ...prev.slice(idx + 1),
                            ];
                            return next;
                          });
                          toast.success("Framework duplicated");
                        }}
                        onDisable={(id: number) => {
                          setFrameworks((prev) => {
                            const updated = prev.map((p) =>
                              p.id === id
                                ? { ...p, status: "Disabled", isDefault: false }
                                : p
                            );
                            // if the currently selected framework was disabled, pick the first non-disabled
                            if (selectedFrameworkId === id) {
                              const firstActive = updated.find(
                                (f) => f.status !== "Disabled"
                              );
                              setSelectedFrameworkId(firstActive?.id ?? null);
                            }
                            return updated;
                          });
                          toast.success("Framework disabled");
                        }}
                        onEdit={(id: number) => {
                          const fw =
                            frameworks.find((f) => f.id === id) ?? null;
                          setEditFramework(fw);
                          setNewFrameworkOpen(true);
                        }}
                      />

                      <div className="mt-2 rounded-[14px] border-2 border-dashed border-gray-300 p-4 text-gray-700">
                        Default framework is snapshoted onto{" "}
                        <strong>new jobs</strong> so historical results remain
                        stable when defaults change.
                      </div>
                    </div>
                  )}
                </div>

                <QualityLiveCalculator frameworks={frameworks} />
              </div>
            </TabsContent>
          </Tabs>

          {/* Info: static mock notice (only show on Quality tab) */}
          {activeTab === "quality" && (
            <StaticNotice className="mt-6">
              Users / Projects / Resources are static in this mock. Only{" "}
              <strong className="text-gray-800">Quality</strong> is interactive.
            </StaticNotice>
          )}

          <NewFrameworkModal
            isOpen={newFrameworkOpen}
            onClose={() => {
              setNewFrameworkOpen(false);
              setEditFramework(null);
            }}
            frameworks={frameworks}
            initial={editFramework}
            onSave={(fw) => {
              setFrameworks((prev) => {
                const exists = prev.some((p) => p.id === fw.id);
                if (exists) {
                  // update existing
                  return prev.map((p) => (p.id === fw.id ? fw : p));
                }
                // new: prepend
                return [fw, ...prev];
              });
              setEditFramework(null);
              toast.success(`Framework "${fw.name}" saved`);
            }}
          />

          {/* Delete single user confirmation */}
          <ConfirmationModal
            isOpen={confirmDeleteOpen}
            onClose={() => {
              setConfirmDeleteOpen(false);
              setPendingDeleteUser(null);
            }}
            onConfirm={async () => {
              if (!pendingDeleteUser) return;
              try {
                await deleteClientUser(
                  parseInt(clientId),
                  pendingDeleteUser.id
                );
                toast.success("User deleted successfully");
                await fetchClientUsers();
              } catch (e: any) {
                toast.error(e?.message || "Failed to delete user");
              } finally {
                setConfirmDeleteOpen(false);
                setPendingDeleteUser(null);
              }
            }}
            title="Delete Client User"
            message={`Are you sure you want to delete "${
              pendingDeleteUser?.email || ""
            }"? This action cannot be undone.`}
            confirmText="Delete"
            variant="danger"
          />

          {/* Delete bulk users confirmation */}
          <ConfirmationModal
            isOpen={confirmBulkOpen}
            onClose={() => {
              setConfirmBulkOpen(false);
              setPendingBulkIds([]);
            }}
            onConfirm={async () => {
              if (pendingBulkIds.length === 0) return;
              try {
                const res = await bulkDeleteClientUsers(pendingBulkIds);
                if (res.success) {
                  toast.success("Selected users deleted successfully");
                  await fetchClientUsers();
                } else {
                  toast.error(res.message || "Failed to delete selected users");
                }
              } catch (e: any) {
                toast.error(e?.message || "Failed to delete selected users");
              } finally {
                setConfirmBulkOpen(false);
                setPendingBulkIds([]);
              }
            }}
            title="Delete Selected Users"
            message={`Are you sure you want to delete ${
              pendingBulkIds.length
            } selected user${
              pendingBulkIds.length > 1 ? "s" : ""
            }? This action cannot be undone.`}
            confirmText="Delete All"
            variant="danger"
          />

          {/* Edit Client Modal */}
          <EditClientModal
            isOpen={editClientOpen}
            onClose={() => setEditClientOpen(false)}
            onSubmit={async (data: { name: string }) => {
              if (!client) return;
              try {
                const payload: UpdateClientPayload = { name: data.name };
                await updateClient(client.id, payload);
                toast.success("Client updated successfully");
                await fetchClient();
                setEditClientOpen(false);
              } catch (e: any) {
                toast.error(e?.message || "Failed to update client");
              }
            }}
            client={client as any}
          />
        </div>
      </main>
    </div>
  );
}
