export const metadata = {
  title: "Edit Profile | CSE BU",
};

// Directly import the client component (no dynamic, no ssr:false)
import ProfileClient from "./ProfileClient";

export default function Page() {
  return <ProfileClient />;
}
