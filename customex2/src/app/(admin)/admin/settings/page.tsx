"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Save, Users, Mail, CreditCard } from "lucide-react";

export default function AdminSettingsPage() {
  const currentUser = useQuery(api.auth.getCurrentUser);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-gray-600">Manage your store settings</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Account Info */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3 mb-4">
            <Users className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">
              Admin Account
            </h2>
          </div>
          {currentUser === undefined ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-gray-600">
                <span className="font-medium">Email:</span> {currentUser?.email}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Role:</span>{" "}
                {currentUser?.isAdmin ? "Administrator" : "User"}
              </p>
            </div>
          )}
        </div>

        {/* Stripe Configuration */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3 mb-4">
            <CreditCard className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">
              Payment Settings
            </h2>
          </div>
          <p className="text-gray-600 text-sm mb-4">
            Stripe is configured via environment variables. Make sure the
            following are set:
          </p>
          <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
            <li>STRIPE_SECRET_KEY</li>
            <li>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</li>
            <li>STRIPE_WEBHOOK_SECRET</li>
          </ul>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => window.open("https://dashboard.stripe.com", "_blank")}
          >
            Open Stripe Dashboard
          </Button>
        </div>

        {/* Email Configuration */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3 mb-4">
            <Mail className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">
              Email Settings
            </h2>
          </div>
          <p className="text-gray-600 text-sm">
            Email notifications are sent for order confirmations and status
            updates. Configure your email provider (Resend, SendGrid, etc.) in
            the environment variables.
          </p>
          <div className="mt-4 rounded-lg bg-yellow-50 border border-yellow-200 p-3">
            <p className="text-sm text-yellow-800">
              Email sending is not yet configured. Add your email provider
              credentials to enable notifications.
            </p>
          </div>
        </div>

        {/* Store Info */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Store Information
            </h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Store Name
              </label>
              <input
                type="text"
                defaultValue="BoxTote"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Support Email
              </label>
              <input
                type="email"
                placeholder="support@example.com"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                disabled
              />
            </div>
            <p className="text-sm text-gray-500">
              Store settings will be configurable in a future update.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
