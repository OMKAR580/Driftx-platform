import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-0px)] items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-[26px] border border-white/10 bg-white/[0.04] p-7 shadow-[0_25px_80px_rgba(0,0,0,0.55)] backdrop-blur">
        <div className="mb-6">
          <div className="text-xs font-semibold tracking-[0.22em] text-white/60">
            DRIFTX INDIA
          </div>
          <h1 className="mt-2 font-mono text-2xl tracking-normal text-white">
            Admin Access
          </h1>
          <p className="mt-2 text-sm leading-6 text-white/65">
            Secure dashboard login for inquiries, registrations, bookings, and payments.
          </p>
        </div>
        <AdminLoginForm />
        <div className="mt-6 text-xs leading-5 text-white/45">
          Tip: seed your first admin using <span className="text-white/70">`npm run db:seed`</span>.
        </div>
      </div>
    </div>
  );
}

