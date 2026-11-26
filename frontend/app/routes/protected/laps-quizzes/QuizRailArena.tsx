import { Clapperboard, Radio } from "lucide-react";

export default function QuizRailArena({
  liveSessions,
  attemptsInProgress,
  participants,
  onLive,
  collapsed = false,
}: {
  liveSessions: number;
  attemptsInProgress: number;
  participants: number;
  onLive: () => void;
  collapsed?: boolean;
}) {
  const live = liveSessions > 0;

  return (
    <div
      className="quiz-arena"
      data-live={live ? "true" : "false"}
      data-collapsed={collapsed ? "true" : "false"}
    >
      <div className="quiz-arena-stage" aria-hidden>
        <span className="quiz-arena-stage-icon">
          <Clapperboard className="size-8" strokeWidth={1.75} />
        </span>
      </div>

      {!collapsed && (
        <>
          <div className="quiz-arena-copy">
            <p className="quiz-arena-kicker">
              {live ? (
                <>
                  <span className="quiz-live-dot" /> Arena live
                </>
              ) : (
                <>
                  <Radio className="size-3" /> Arena standby
                </>
              )}
            </p>
            <p className="quiz-arena-title">
              {live ? "Competition in motion" : "Ready when you are"}
            </p>
            <p className="quiz-arena-sub">
              {attemptsInProgress} attempt{attemptsInProgress === 1 ? "" : "s"} ·{" "}
              {participants} participant{participants === 1 ? "" : "s"}
            </p>
          </div>

          <div className="quiz-arena-meters" aria-hidden>
            <div className="quiz-arena-meter">
              <span
                style={{ width: `${Math.min(100, participants * 8 + 18)}%` }}
              />
            </div>
            <div className="quiz-arena-meter delay">
              <span
                style={{
                  width: `${Math.min(100, attemptsInProgress * 12 + 24)}%`,
                }}
              />
            </div>
            <div className="quiz-arena-meter delay-2">
              <span
                style={{ width: `${Math.min(100, liveSessions * 35 + 30)}%` }}
              />
            </div>
          </div>

          <div className="quiz-arena-actions">
            <button
              type="button"
              className="quiz-arena-btn primary"
              onClick={onLive}
            >
              <Radio className="size-3.5" />
              Live control
            </button>
          </div>
        </>
      )}

      {collapsed && (
        <button
          type="button"
          className="quiz-arena-btn primary quiz-arena-btn--icon"
          onClick={onLive}
          aria-label="Live control"
          title="Live control"
        >
          <Radio className="size-3.5" />
        </button>
      )}
    </div>
  );
}
