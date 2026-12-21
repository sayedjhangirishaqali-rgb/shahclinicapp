import AccountClient from "../../components/AccountClient";

export const metadata = {
  title: "My Account",
  description:
    "Login with email OTP, view your purchase history and set your interests for future purchases at Shah Clinic & Medical Store.",
};

export default function AccountPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:py-20">
      <AccountClient />
    </section>
  );
}
