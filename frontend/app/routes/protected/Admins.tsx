import UserManagement from "@/components/users/UserManagement";

export function meta() {
  return [{ title: "Staff & officers" }];
}

const Admins = () => {
  return (
    <UserManagement
      role="staff"
      title="Staff & officers"
      description="Admins and association officers. Assign roles from a member’s profile."
    />
  );
};

export default Admins;
