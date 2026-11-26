import UserManagement from "@/components/users/UserManagement";
import LevelChangeQueue from "@/components/users/LevelChangeQueue";

export function meta() {
  return [{ title: "Students · LAPS" }];
}

export default function StudentMembers() {
  return (
    <div className="mx-auto w-full min-w-0 max-w-350 space-y-3 pb-28 md:space-y-4 md:pb-16">
      <LevelChangeQueue />
      <UserManagement
        role="student"
        title="Students"
        description="Confirm matric records, clear dues, and control AI study access across LAPS membership."
      />
    </div>
  );
}
