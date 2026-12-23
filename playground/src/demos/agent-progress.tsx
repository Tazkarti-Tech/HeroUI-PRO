import type {AgentProgressStatus, AgentProgressTaskStatus} from "@tazkarti-tech/ui";
import type {Demo} from "../demo.ts";

import {ArrowRotateRight} from "@gravity-ui/icons";
import {Button} from "@heroui/react";
import {AgentProgress} from "@tazkarti-tech/ui";
import {useEffect, useState} from "react";

const TASKS = [
  {active: "Bumping versions in 12 packages", elapsed: "8s", title: "Bump versions in 12 packages"},
  {active: "Generating the changelog", elapsed: "21s", title: "Generate the changelog"},
  {active: "Running the test suite", elapsed: "1m 36s", title: "Run the test suite"},
  {active: "Checking bundle size", elapsed: "12s", title: "Build and check bundle size"},
];

function Run() {
  const [step, setStep] = useState(0);
  const isAsking = step === TASKS.length;
  const isDone = step > TASKS.length;

  useEffect(() => {
    if (step >= TASKS.length) return;
    const timer = setTimeout(() => setStep(step + 1), 1600);

    return () => clearTimeout(timer);
  }, [step]);

  return (
    <AgentProgress
      className="max-w-md"
      status={isDone ? "complete" : isAsking ? "awaiting-input" : "running"}
    >
      <AgentProgress.Header>
        <AgentProgress.Title>Prepare the v2.4.0 release</AgentProgress.Title>
        <AgentProgress.Summary>
          {Math.min(step, TASKS.length + 1)} of {TASKS.length + 1}
        </AgentProgress.Summary>
        <AgentProgress.Indicator />
      </AgentProgress.Header>
      <AgentProgress.Content>
        <AgentProgress.List>
          {TASKS.map(({active, elapsed, title}, index) => (
            <AgentProgress.Task
              key={title}
              activeLabel={active}
              elapsed={index < step ? elapsed : undefined}
              status={index < step ? "complete" : index === step ? "active" : "pending"}
            >
              <AgentProgress.TaskTitle>{title}</AgentProgress.TaskTitle>
              <AgentProgress.TaskMeta />
            </AgentProgress.Task>
          ))}
          <AgentProgress.Task
            status={isDone ? "complete" : isAsking ? "requires-action" : "pending"}
          >
            <AgentProgress.TaskTitle>Publish to npm</AgentProgress.TaskTitle>
            {isAsking ? (
              <>
                <AgentProgress.TaskDescription>
                  This makes v2.4.0 public.
                </AgentProgress.TaskDescription>
                <AgentProgress.TaskActions>
                  <Button size="sm" onPress={() => setStep(step + 1)}>
                    Publish
                  </Button>
                  <Button size="sm" variant="secondary" onPress={() => setStep(0)}>
                    Start over
                  </Button>
                </AgentProgress.TaskActions>
              </>
            ) : null}
          </AgentProgress.Task>
        </AgentProgress.List>
      </AgentProgress.Content>
      {isDone ? <AgentProgress.Footer>v2.4.0 is live on npm.</AgentProgress.Footer> : null}
    </AgentProgress>
  );
}

const states: [AgentProgressStatus, AgentProgressTaskStatus, string][] = [
  ["awaiting-input", "requires-action", "Publish to npm"],
  ["error", "error", "Build and check bundle size"],
  ["stopped", "active", "Run the test suite"],
];

export const demos: Demo[] = [
  {
    component: () => (
      <div className="flex min-h-96 w-[448px] items-start">
        <Run />
      </div>
    ),
    id: "run",
    title: "A run",
  },
  {
    component: () => (
      <div className="flex w-[448px] flex-col gap-4">
        {states.map(([status, taskStatus, task]) => (
          <AgentProgress key={status} defaultExpanded={status === "error"} status={status}>
            <AgentProgress.HeaderRow>
              <AgentProgress.Header>
                <AgentProgress.Title>Prepare the v2.4.0 release</AgentProgress.Title>
                <AgentProgress.StatusMark />
                <AgentProgress.Summary>{task}</AgentProgress.Summary>
                <AgentProgress.Indicator />
              </AgentProgress.Header>
              {status === "error" ? (
                <AgentProgress.HeaderAction>
                  <Button size="sm" variant="secondary">
                    <ArrowRotateRight />
                    Retry
                  </Button>
                </AgentProgress.HeaderAction>
              ) : null}
            </AgentProgress.HeaderRow>
            <AgentProgress.Content>
              <AgentProgress.List>
                <AgentProgress.Task elapsed="8s" status="complete">
                  <AgentProgress.TaskTitle>Bump versions</AgentProgress.TaskTitle>
                  <AgentProgress.TaskMeta />
                </AgentProgress.Task>
                <AgentProgress.Task status="skipped">
                  <AgentProgress.TaskTitle>Generate the changelog</AgentProgress.TaskTitle>
                </AgentProgress.Task>
                <AgentProgress.Task status={taskStatus}>
                  <AgentProgress.TaskTitle>{task}</AgentProgress.TaskTitle>
                  <AgentProgress.TaskDescription>
                    The bundle grew by 14 kB, over the 10 kB limit.
                  </AgentProgress.TaskDescription>
                </AgentProgress.Task>
                <AgentProgress.Task>
                  <AgentProgress.TaskTitle>Draft the release notes</AgentProgress.TaskTitle>
                </AgentProgress.Task>
              </AgentProgress.List>
            </AgentProgress.Content>
          </AgentProgress>
        ))}
        <AgentProgress size="sm" variant="plain">
          <AgentProgress.Header>
            <AgentProgress.Title>Tasks</AgentProgress.Title>
            <AgentProgress.Summary>1 of 3</AgentProgress.Summary>
            <AgentProgress.Indicator />
          </AgentProgress.Header>
          <AgentProgress.Content>
            <AgentProgress.List>
              <AgentProgress.Task status="complete">
                <AgentProgress.TaskTitle>Bump versions</AgentProgress.TaskTitle>
              </AgentProgress.Task>
              <AgentProgress.Task activeLabel="Generating the changelog" status="active">
                <AgentProgress.TaskTitle>Generate the changelog</AgentProgress.TaskTitle>
              </AgentProgress.Task>
              <AgentProgress.Task>
                <AgentProgress.TaskTitle>Draft the release notes</AgentProgress.TaskTitle>
              </AgentProgress.Task>
            </AgentProgress.List>
          </AgentProgress.Content>
        </AgentProgress>
      </div>
    ),
    id: "states",
    title: "Header states and plain variant",
  },
];
