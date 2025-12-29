import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboardLoading() {
  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-2 h-5 w-64" />
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-gray-200 bg-white p-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-2 h-10 w-20" />
            <Skeleton className="mt-2 h-3 w-32" />
          </div>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-4">
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="p-4">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="pb-3 text-left">
                  <Skeleton className="h-4 w-20" />
                </th>
                <th className="pb-3 text-left">
                  <Skeleton className="h-4 w-24" />
                </th>
                <th className="pb-3 text-left">
                  <Skeleton className="h-4 w-16" />
                </th>
                <th className="pb-3 text-left">
                  <Skeleton className="h-4 w-20" />
                </th>
                <th className="pb-3 text-left">
                  <Skeleton className="h-4 w-16" />
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3">
                    <Skeleton className="h-5 w-28" />
                  </td>
                  <td className="py-3">
                    <Skeleton className="h-5 w-32" />
                  </td>
                  <td className="py-3">
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </td>
                  <td className="py-3">
                    <Skeleton className="h-5 w-16" />
                  </td>
                  <td className="py-3">
                    <Skeleton className="h-5 w-24" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
