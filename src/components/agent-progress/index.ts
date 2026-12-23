import {
  AgentProgressContent,
  AgentProgressFooter,
  AgentProgressHeader,
  AgentProgressHeaderAction,
  AgentProgressHeaderRow,
  AgentProgressIndicator,
  AgentProgressList,
  AgentProgressRoot,
  AgentProgressStatusMark,
  AgentProgressSummary,
  AgentProgressTask,
  AgentProgressTaskActions,
  AgentProgressTaskContent,
  AgentProgressTaskDescription,
  AgentProgressTaskIndicator,
  AgentProgressTaskMeta,
  AgentProgressTaskTitle,
  AgentProgressTitle,
} from "./agent-progress.tsx";

export * from "./agent-progress.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const AgentProgress = Object.assign(AgentProgressRoot, {
  Content: AgentProgressContent,
  Footer: AgentProgressFooter,
  Header: AgentProgressHeader,
  HeaderAction: AgentProgressHeaderAction,
  HeaderRow: AgentProgressHeaderRow,
  Indicator: AgentProgressIndicator,
  List: AgentProgressList,
  Root: AgentProgressRoot,
  StatusMark: AgentProgressStatusMark,
  Summary: AgentProgressSummary,
  Task: AgentProgressTask,
  TaskActions: AgentProgressTaskActions,
  TaskContent: AgentProgressTaskContent,
  TaskDescription: AgentProgressTaskDescription,
  TaskIndicator: AgentProgressTaskIndicator,
  TaskMeta: AgentProgressTaskMeta,
  TaskTitle: AgentProgressTaskTitle,
  Title: AgentProgressTitle,
});
