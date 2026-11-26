import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  addCandidate,
  createElection,
  deleteCandidate,
  deleteElection,
  getElection,
  listElections,
  updateElection,
} from "@/lib/api";
import { queryError } from "@/components/laps/format";
import type { ElectionPosition, ElectionRequirements } from "@/types";
import type { FormStep } from "./constants";
import {
  countCriteria,
  defaultPositions,
  defaultRequirements,
  fromLocalInput,
} from "./helpers";

export function useLapsElectionsPage() {
  const client = useQueryClient();
  const elections = useQuery({
    queryKey: ["elections", "admin"],
    queryFn: listElections,
  });

  const [step, setStep] = useState<FormStep>("basics");
  const [openSections, setOpenSections] = useState<Record<FormStep, boolean>>({
    basics: true,
    positions: true,
    criteria: true,
    schedule: false,
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [allowSelfVote, setAllowSelfVote] = useState(true);
  const [allowRegistration, setAllowRegistration] = useState(true);
  const [positions, setPositions] =
    useState<ElectionPosition[]>(defaultPositions);
  const [customPosition, setCustomPosition] = useState("");
  const [requirements, setRequirements] =
    useState<ElectionRequirements>(defaultRequirements);
  const [customRule, setCustomRule] = useState("");
  const [registerStartAt, setRegisterStartAt] = useState("");
  const [registerEndAt, setRegisterEndAt] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");

  const [selected, setSelected] = useState("");
  const [candidate, setCandidate] = useState({
    name: "",
    position: "",
    manifesto: "",
  });
  const [editPositions, setEditPositions] = useState<ElectionPosition[]>([]);
  const [editCustomPosition, setEditCustomPosition] = useState("");
  const [editRequirements, setEditRequirements] =
    useState<ElectionRequirements>(defaultRequirements);

  const detail = useQuery({
    queryKey: ["election", selected],
    queryFn: () => getElection(selected),
    enabled: Boolean(selected),
  });

  useEffect(() => {
    if (!detail.data) return;
    const fromConfigs = detail.data.positions?.length
      ? detail.data.positions
      : (detail.data.allowedPositions ?? []).map((name) => ({
          name,
          seats: 1,
        }));
    setEditPositions(fromConfigs);
    setEditRequirements({
      ...defaultRequirements(),
      ...(detail.data.requirements ?? {}),
      departments: [],
      faculties: [],
    });
  }, [detail.data]);

  const refresh = () => {
    client.invalidateQueries({ queryKey: ["elections"] });
    client.invalidateQueries({ queryKey: ["election", selected] });
  };

  const create = useMutation({
    mutationFn: () =>
      createElection({
        title: title.trim(),
        description: description.trim() || undefined,
        allowSelfVote,
        allowRegistration,
        status: "draft",
        requirements: {
          ...requirements,
          departments: [],
          faculties: [],
        },
        positions,
        allowedPositions: positions.map((p) => p.name),
        registerStartAt: fromLocalInput(registerStartAt),
        registerEndAt: fromLocalInput(registerEndAt),
        startAt: fromLocalInput(startAt),
        endAt: fromLocalInput(endAt),
      }),
    onSuccess: (election) => {
      setTitle("");
      setDescription("");
      setRequirements(defaultRequirements());
      setPositions(defaultPositions());
      setRegisterStartAt("");
      setRegisterEndAt("");
      setStartAt("");
      setEndAt("");
      setSelected(election._id);
      setStep("basics");
      refresh();
      toast.success("Draft election created");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const saveManage = useMutation({
    mutationFn: async () => {
      if (!selected) throw new Error("Select an election first");
      await updateElection(selected, {
        positions: editPositions,
        allowedPositions: editPositions.map((p) => p.name),
        requirements: {
          ...editRequirements,
          departments: [],
          faculties: [],
        },
        allowRegistration: detail.data?.allowRegistration !== false,
      });
    },
    onSuccess: () => {
      refresh();
      toast.success("Election rules saved");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const open = useMutation({
    mutationFn: (id: string) => updateElection(id, { status: "open" }),
    onSuccess: () => {
      refresh();
      toast.success("Election opened");
    },
    onError: (error) => toast.error(queryError(error)),
  });
  const close = useMutation({
    mutationFn: (id: string) => updateElection(id, { status: "closed" }),
    onSuccess: () => {
      refresh();
      toast.success("Election closed");
    },
    onError: (error) => toast.error(queryError(error)),
  });
  const remove = useMutation({
    mutationFn: deleteElection,
    onSuccess: () => {
      setSelected("");
      refresh();
      toast.success("Election deleted");
    },
    onError: (error) => toast.error(queryError(error)),
  });
  const add = useMutation({
    mutationFn: () => addCandidate(selected, candidate),
    onSuccess: () => {
      setCandidate({ name: "", position: "", manifesto: "" });
      refresh();
      toast.success("Candidate added");
    },
    onError: (error) => toast.error(queryError(error)),
  });
  const drop = useMutation({
    mutationFn: (candidateId: string) => deleteCandidate(selected, candidateId),
    onSuccess: () => {
      refresh();
      toast.success("Candidate removed");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const counts = useMemo(() => {
    const rows = elections.data ?? [];
    return {
      all: rows.length,
      draft: rows.filter((e) => e.status === "draft").length,
      open: rows.filter((e) => e.status === "open").length,
      closed: rows.filter((e) => e.status === "closed").length,
    };
  }, [elections.data]);

  const criteriaCount = useMemo(
    () => countCriteria(requirements),
    [requirements],
  );

  const goStep = (next: FormStep) => {
    setStep(next);
    setOpenSections((prev) => ({ ...prev, [next]: true }));
    document.getElementById(`election-step-${next}`)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const toggleAllowRegistrationOnSelected = (checked: boolean) => {
    if (!selected) return;
    updateElection(selected, { allowRegistration: checked }).then(refresh);
  };

  return {
    elections,
    detail,
    step,
    openSections,
    setOpenSections,
    title,
    setTitle,
    description,
    setDescription,
    allowSelfVote,
    setAllowSelfVote,
    allowRegistration,
    setAllowRegistration,
    positions,
    setPositions,
    customPosition,
    setCustomPosition,
    requirements,
    setRequirements,
    customRule,
    setCustomRule,
    registerStartAt,
    setRegisterStartAt,
    registerEndAt,
    setRegisterEndAt,
    startAt,
    setStartAt,
    endAt,
    setEndAt,
    selected,
    setSelected,
    candidate,
    setCandidate,
    editPositions,
    setEditPositions,
    editCustomPosition,
    setEditCustomPosition,
    editRequirements,
    setEditRequirements,
    create,
    saveManage,
    open,
    close,
    remove,
    add,
    drop,
    counts,
    criteriaCount,
    goStep,
    toggleAllowRegistrationOnSelected,
  };
}

export type LapsElectionsPage = ReturnType<typeof useLapsElectionsPage>;
