"use client";

import { useState } from "react";
import CustomerLogin from "./CustomerLogin";
import ContactForm from "./ContactForm";

/** Contact page client wrapper: OTP login → verified customer → message form. */
export default function ContactBooker() {
  const [customer, setCustomer] = useState(null);

  return (
    <div className="space-y-6">
      <CustomerLogin onVerified={(session) => setCustomer(session)} onLogout={() => setCustomer(null)} />
      {customer ? (
        <ContactForm customer={customer} />
      ) : (
        <div className="rounded-[2rem] border border-dashed border-teal-200 bg-teal-50/60 p-6 text-center">
          <p className="font-extrabold text-teal-900">Verify your email to send a message</p>
          <p className="mt-1 text-sm leading-relaxed text-teal-800/80">
            Enter your email above, verify the OTP code, then fill the form to send your request to the clinic.
            Your reply will come to this email.
          </p>
        </div>
      )}
    </div>
  );
}
