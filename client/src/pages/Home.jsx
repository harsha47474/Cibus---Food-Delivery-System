import React from "react";
import { useSelector } from "react-redux";
import Navbar from "../components/Navbar";
import UserDashboard from "../components/user/UserDashboard";
import OwnerDashboard from "../components/owner/OwnerDashboard";
import DeliveryBoyDashboard from "../components/delivery/DeliveryBoyDashboard";

export default function Home() {
  const { userData } = useSelector((state) => state.user);
  const role = userData?.role;

  return (
    <div className="min-h-screen w-full bg-(--bg-color) text-(--fg-color) pb-10">
      <Navbar />

      {role === "owner" && <OwnerDashboard userData={userData} />}
      {role === "deliveryBoy" && <DeliveryBoyDashboard userData={userData} />}
      {(!role || role === "user") && <UserDashboard userData={userData} />}
    </div>
  );
}
