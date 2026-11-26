import { useQuery } from "@tanstack/react-query";
import { getDuesQueue, getUsers, getUserStats } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { User } from "@/types";
import OpsAccordion from "@/components/dashboard/OpsAccordion";

/**
 * Membership ops panel — provisional matric + dues queues
 * rendered in the Peoplexio-style accordion.
 */
export default function ActiveAssignmentsBoard({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const { data: session } = authClient.useSession();
  const stats = useQuery({
    queryKey: ["users", "stats", "student", "pulse"],
    queryFn: () => getUserStats("student"),
  });
  const students = useQuery({
    queryKey: ["users", "student", "pulse"],
    queryFn: () => getUsers({ role: "student", limit: 50 }),
  });
  const dues = useQuery({
    queryKey: ["dues", "pending", "pulse"],
    queryFn: () => getDuesQueue("pending"),
  });

  const provisional = (students.data?.res || []).filter(
    (member: User) =>
      member.isProvisional ||
      member.matricStatus === "provisional" ||
      Boolean(member.pendingMatricNumber),
  );

  if (!session) return null;

  return (
    <div className={className}>
      <OpsAccordion
        provisional={provisional}
        pendingDues={dues.data?.length ?? 0}
        provisionalTotal={stats.data?.provisional}
        delay={delay}
      />
    </div>
  );
}
