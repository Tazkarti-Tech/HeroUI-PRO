import type {Demo} from "../demo.ts";
import type {PromptInputStatus} from "@tazkarti-tech/ui";

import {Paperclip, Sun, Ticket} from "@gravity-ui/icons";
import {Avatar, Description, Dropdown, Label, Menu} from "@heroui/react";
import {
  ChatAttachment,
  ChatAttachmentGroup,
  ChatAttachmentInput,
  PromptInput,
  PromptSuggestion,
  TokenFieldValue,
  usePromptInputTokens,
} from "@tazkarti-tech/ui";
import {useEffect, useRef, useState} from "react";

function Sent({text}: {text?: string}) {
  return text ? <p className="text-center text-sm text-muted">Sent: {text}</p> : null;
}

function Default() {
  const [value, setValue] = useState("");
  const [sent, setSent] = useState<string>();

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <PromptInput
        value={value}
        onSubmit={() => {
          setSent(value);
          setValue("");
        }}
        onValueChange={setValue}
      >
        <PromptInput.Shell>
          <PromptInput.Content>
            <PromptInput.TextArea placeholder="Ask about matches, seats or orders" />
          </PromptInput.Content>
          <PromptInput.Toolbar>
            <PromptInput.ToolbarStart>
              <PromptInput.Action aria-label="Attach a file" tooltip="Attach a file">
                <Paperclip />
              </PromptInput.Action>
            </PromptInput.ToolbarStart>
            <PromptInput.ToolbarEnd>
              <PromptInput.Send />
            </PromptInput.ToolbarEnd>
          </PromptInput.Toolbar>
        </PromptInput.Shell>
        <PromptInput.Footer>AI can make mistakes. Check important information.</PromptInput.Footer>
      </PromptInput>
      <Sent text={sent} />
    </div>
  );
}

function Layouts() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      {(["compact", "inline"] as const).map((layout) => (
        <LayoutDemo key={layout} layout={layout} />
      ))}
      <LayoutDemo layout="stacked" variant="secondary" />
    </div>
  );
}

function LayoutDemo({
  layout,
  variant,
}: {
  layout: "compact" | "inline" | "stacked";
  variant?: "secondary";
}) {
  const [value, setValue] = useState("");

  return (
    <PromptInput
      layout={layout}
      value={value}
      variant={variant}
      onSubmit={() => setValue("")}
      onValueChange={setValue}
    >
      <PromptInput.Shell>
        <PromptInput.Content>
          <PromptInput.TextArea placeholder={variant ? `${layout}, ${variant}` : layout} />
        </PromptInput.Content>
        <PromptInput.Toolbar>
          <PromptInput.ToolbarStart>
            <PromptInput.Action aria-label="Attach a file">
              <Paperclip />
            </PromptInput.Action>
          </PromptInput.ToolbarStart>
          <PromptInput.ToolbarEnd>
            <PromptInput.Send />
          </PromptInput.ToolbarEnd>
        </PromptInput.Toolbar>
      </PromptInput.Shell>
    </PromptInput>
  );
}

function Attachments() {
  const [value, setValue] = useState("");
  const [files, setFiles] = useState([{id: 1, name: "seat-plan.pdf", size: 824120}]);
  const nextId = useRef(2);

  return (
    <ChatAttachmentInput
      onFilesSelected={(added) =>
        setFiles((current) => [
          ...current,
          ...added.map(({name, size}) => ({id: nextId.current++, name, size})),
        ])
      }
    >
      <PromptInput
        className="max-w-xl"
        layout="compact"
        value={value}
        onSubmit={() => {
          setValue("");
          setFiles([]);
        }}
        onValueChange={setValue}
      >
        <ChatAttachmentInput.Dropzone
          render={(props) => (
            <PromptInput.Shell {...props}>
              <PromptInput.Content>
                {files.length > 0 ? (
                  <PromptInput.Attachments>
                    <ChatAttachmentGroup>
                      {files.map(({id, name, size}) => (
                        <ChatAttachment key={id} name={name} size={size} surface="composer">
                          <ChatAttachment.Preview />
                          <ChatAttachment.Info />
                          <ChatAttachment.Remove
                            onPress={() => setFiles((all) => all.filter((file) => file.id !== id))}
                          />
                        </ChatAttachment>
                      ))}
                    </ChatAttachmentGroup>
                  </PromptInput.Attachments>
                ) : null}
                <PromptInput.TextArea placeholder="Ask about your files" />
              </PromptInput.Content>
              <PromptInput.Toolbar>
                <PromptInput.ToolbarStart>
                  <ChatAttachmentInput.Trigger
                    render={(trigger) => (
                      <PromptInput.Action aria-label="Attach files" {...trigger}>
                        <Paperclip />
                      </PromptInput.Action>
                    )}
                  />
                </PromptInput.ToolbarStart>
                <PromptInput.ToolbarEnd>
                  <PromptInput.Send />
                </PromptInput.ToolbarEnd>
              </PromptInput.Toolbar>
            </PromptInput.Shell>
          )}
        />
      </PromptInput>
    </ChatAttachmentInput>
  );
}

const PEOPLE = [
  {id: "mona", name: "Mona Adel", role: "Support"},
  {id: "karim", name: "Karim Nabil", role: "Gate control"},
  {id: "salma", name: "Salma Hassan", role: "Refunds"},
];

const COMMANDS = [
  {about: "Pay an order back", id: "refund"},
  {about: "Hold seats for ten minutes", id: "hold"},
  {about: "Shorten a conversation", id: "summarize"},
];

function Tokens() {
  const tokens = usePromptInputTokens({
    defaultValue: new TokenFieldValue([
      {text: "Ask ", type: "text"},
      {text: "@mona", type: "token"},
      {text: " to check order 4821, then ", type: "text"},
      {text: "/refund", type: "token"},
      {text: " it. ", type: "text"},
    ]),
  });
  const [sent, setSent] = useState<string>();
  const query = tokens.query.toLowerCase();

  return (
    <div className="flex min-h-72 w-full max-w-xl flex-col gap-4">
      <PromptInput
        onSubmit={() => {
          setSent(tokens.value.toString());
          tokens.setValue(new TokenFieldValue([]));
        }}
      >
        <PromptInput.Shell>
          <PromptInput.Tokens>
            <PromptInput.Content>
              <PromptInput.TokenInput
                placeholder="@ for a colleague, / for a command"
                tokens={tokens}
              />
            </PromptInput.Content>
            <PromptInput.TokenSuggestions tokens={tokens}>
              {tokens.trigger === "@" ? (
                <Menu
                  aria-label="Colleagues"
                  items={PEOPLE.filter(({id}) => id.startsWith(query))}
                >
                  {({id, name, role}) => (
                    <Menu.Item
                      id={id}
                      textValue={name}
                      onAction={() => tokens.insertToken(`@${id}`, {value: id})}
                    >
                      <Avatar className="size-6 text-[10px]" size="sm">
                        <Avatar.Fallback>{name[0]}</Avatar.Fallback>
                      </Avatar>
                      <Label>{name}</Label>
                      <Description className="ms-auto">{role}</Description>
                    </Menu.Item>
                  )}
                </Menu>
              ) : (
                <Menu
                  aria-label="Commands"
                  items={COMMANDS.filter(({id}) => id.startsWith(query))}
                >
                  {({about, id}) => (
                    <Menu.Item
                      id={id}
                      textValue={id}
                      onAction={() => tokens.insertToken(`/${id}`, {value: id})}
                    >
                      <Label>/{id}</Label>
                      <Description className="ms-auto">{about}</Description>
                    </Menu.Item>
                  )}
                </Menu>
              )}
            </PromptInput.TokenSuggestions>
          </PromptInput.Tokens>
          <PromptInput.Toolbar>
            <PromptInput.ToolbarEnd>
              <PromptInput.Send />
            </PromptInput.ToolbarEnd>
          </PromptInput.Toolbar>
        </PromptInput.Shell>
      </PromptInput>
      <Sent text={sent} />
    </div>
  );
}

const QUEUE = [
  {id: 1, text: "Compare the prices of block B and block C, and say which one is in the shade."},
  {id: 2, text: "Hold the two best seats for ten minutes."},
  {id: 3, text: "Send the seat plan to Mona."},
];

function Queue() {
  const [value, setValue] = useState("");
  const [queue, setQueue] = useState(QUEUE);
  const nextId = useRef(4);
  const remove = (id: number) => setQueue((current) => current.filter((item) => item.id !== id));

  return (
    <PromptInput
      className="max-w-xl"
      lockInputOnRun={false}
      status="streaming"
      value={value}
      onStop={() => setQueue([])}
      onSubmit={() => {
        setQueue([...queue, {id: nextId.current++, text: value}]);
        setValue("");
      }}
      onValueChange={setValue}
    >
      <PromptInput.Queue>
        <PromptInput.Queue.List aria-label="Waiting prompts" values={queue} onReorder={setQueue}>
          {queue.map((item) => (
            <PromptInput.Queue.Item key={item.id} value={item}>
              <PromptInput.Queue.Item.Handle />
              <PromptInput.Queue.Item.Body>
                <PromptInput.Queue.Item.Icon />
                <PromptInput.Queue.Item.Content>{item.text}</PromptInput.Queue.Item.Content>
              </PromptInput.Queue.Item.Body>
              <PromptInput.Queue.Item.Actions>
                <PromptInput.Queue.Item.Action onPress={() => remove(item.id)} />
                <PromptInput.Queue.Item.Remove onPress={() => remove(item.id)} />
                <Dropdown>
                  <PromptInput.Queue.Item.More />
                  <Dropdown.Popover>
                    <Dropdown.Menu
                      onAction={() => {
                        setValue(item.text);
                        remove(item.id);
                      }}
                    >
                      <Dropdown.Item id="edit" textValue="Edit">
                        <Label>Edit</Label>
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown.Popover>
                </Dropdown>
              </PromptInput.Queue.Item.Actions>
            </PromptInput.Queue.Item>
          ))}
        </PromptInput.Queue.List>
      </PromptInput.Queue>
      <PromptInput.Shell>
        <PromptInput.Content>
          <PromptInput.TextArea allowSubmitWhileRunning placeholder="Enter puts it in the queue" />
        </PromptInput.Content>
        <PromptInput.Toolbar>
          <PromptInput.ToolbarEnd>
            <PromptInput.Send />
          </PromptInput.ToolbarEnd>
        </PromptInput.Toolbar>
      </PromptInput.Shell>
    </PromptInput>
  );
}

function RunState() {
  const [value, setValue] = useState("Which seats are in the shade?");
  const [status, setStatus] = useState<PromptInputStatus>("ready");

  useEffect(() => {
    if (status !== "submitted" && status !== "streaming") return;
    const timer = setTimeout(
      () => {
        setStatus(status === "submitted" ? "streaming" : "ready");
        if (status === "streaming") setValue("");
      },
      status === "submitted" ? 1200 : 3000,
    );

    return () => clearTimeout(timer);
  }, [status]);

  return (
    <PromptInput
      className="max-w-xl"
      status={status}
      value={value}
      onStop={() => setStatus("error")}
      onSubmit={() => setStatus("submitted")}
      onValueChange={setValue}
    >
      <PromptInput.Shell>
        <PromptInput.Content>
          <PromptInput.TextArea />
        </PromptInput.Content>
        <PromptInput.Toolbar>
          <PromptInput.ToolbarEnd>
            <PromptInput.Send />
          </PromptInput.ToolbarEnd>
        </PromptInput.Toolbar>
      </PromptInput.Shell>
      <PromptInput.Footer>
        Status: {status}. Stop it to see the error state.
      </PromptInput.Footer>
    </PromptInput>
  );
}

function Suggestions() {
  const [value, setValue] = useState("");

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <h3 className="text-center text-2xl font-medium">Where do you want to sit?</h3>
      <PromptInput
        size="lg"
        value={value}
        onSubmit={() => setValue("")}
        onValueChange={setValue}
      >
        <PromptInput.Shell>
          <PromptInput.Content>
            <PromptInput.TextArea placeholder="Describe your day at the stadium" />
          </PromptInput.Content>
          <PromptInput.Toolbar>
            <PromptInput.ToolbarEnd>
              <PromptInput.Send />
            </PromptInput.ToolbarEnd>
          </PromptInput.Toolbar>
        </PromptInput.Shell>
      </PromptInput>
      <PromptSuggestion>
        <PromptSuggestion.Items>
          {[
            {icon: Ticket, text: "Four seats together"},
            {icon: Sun, text: "Seats in the shade"},
          ].map(({icon: Icon, text}) => (
            <PromptSuggestion.Item key={text} onPress={() => setValue(text)}>
              <Icon />
              {text}
            </PromptSuggestion.Item>
          ))}
        </PromptSuggestion.Items>
      </PromptSuggestion>
    </div>
  );
}

export const demos: Demo[] = [
  {component: Default, id: "default", title: "Default"},
  {component: Layouts, id: "layouts", title: "Layouts"},
  {component: Attachments, id: "attachments", title: "Attachments"},
  {component: Tokens, id: "tokens", title: "Mentions and commands"},
  {component: Queue, id: "queue", title: "Queue"},
  {component: RunState, id: "run-state", title: "Run state"},
  {component: Suggestions, id: "suggestions", title: "Suggestions"},
];
