import "@mantine/core/styles.css";
import "@gfazioli/mantine-json-tree/styles.layer.css";
import {
  MantineProvider,
  Container,
  Center,
  Image,
  Flex,
  TextInput,
  Textarea,
  Button,
  Alert,
  LoadingOverlay,
  Divider,
  Text,
  Paper,
} from "@mantine/core";
import { useState, useMemo, useRef } from "react";
import { useForm, UseFormReturnType } from "@mantine/form";
import { GreenApiClient } from "@green-api/whatsapp-api-client-js-v2";
import { JsonTree } from "@gfazioli/mantine-json-tree";
import { theme } from "./theme";

export default function App() {
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const credentialsForm = useForm({
    initialValues: {
      idInstance: "",
      apiTokenInstance: "",
    },
    validate: {
      idInstance: (value) => (!value ? "idInstance is required" : null),
      apiTokenInstance: (value) =>
        !value ? "apiTokenInstance is required" : null,
    },
  });

  const messageForm = useForm({
    initialValues: {
      chatId: "",
      message: "",
    },
    validate: {
      chatId: (value) => (!value ? "chatId is required" : null),
      message: (value) => (!value ? "message is required" : null),
    },
  });

  const fileForm = useForm({
    initialValues: {
      chatId: "",
      fileUrl: "",
    },
    validate: {
      chatId: (value) => (!value ? "chatId is required" : null),
      fileUrl: (value) => {
        if (!value) return "fileUrl is required";
        try {
          new URL(value);
          return null;
        } catch {
          return "Invalid URL format";
        }
      },
    },
  });

  const client = useMemo(
    () =>
      new GreenApiClient({
        idInstance: +credentialsForm.values.idInstance || 0,
        apiTokenInstance: credentialsForm.values.apiTokenInstance,
      }),
    [
      credentialsForm.values.idInstance,
      credentialsForm.values.apiTokenInstance,
    ],
  );

  const scrollToResults = () => {
    if (window.innerWidth < 768 && resultsRef.current) {
      // Small delay to ensure content is rendered
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  };

  const handleApiCall = async (
    apiCall: () => Promise<any>,
    formToValidate?: UseFormReturnType<any>,
  ) => {
    const credentialsValid = !credentialsForm.validate().hasErrors;

    const formValid = formToValidate
      ? !formToValidate.validate().hasErrors
      : true;

    if (credentialsValid && formValid) {
      setLoading(true);
      setError(null);
      try {
        const result = await apiCall();
        setResponse(result);
        scrollToResults();
      } catch (e: any) {
        const errorMsg = e.message || "An error occurred";
        setError(errorMsg);
        scrollToResults();
      } finally {
        setLoading(false);
      }
    }
  };

  const getSettings = () => handleApiCall(() => client.getSettings());
  const getStateInstance = () => handleApiCall(() => client.getStateInstance());

  const sendMessage = () =>
    handleApiCall(
      () =>
        client.sendMessage({
          chatId: messageForm.values.chatId,
          message: messageForm.values.message,
        }),
      messageForm,
    );

  const sendFileByUrl = () =>
    handleApiCall(
      () =>
        client.sendFileByUrl({
          chatId: fileForm.values.chatId,
          file: {
            url: fileForm.values.fileUrl,
            fileName: fileForm.values.fileUrl.split("/").at(-1) ?? "file",
          },
        }),
      fileForm,
    );

  return (
    <MantineProvider theme={theme}>
      <Container pos="relative">
        <LoadingOverlay visible={loading} />

        <Center>
          <Image
            src="/green_api_logo.svg"
            h={100}
            w="auto"
            fit="contain"
            m="xl"
          />
        </Center>

        {error && (
          <Alert
            color="red"
            mb="md"
            onClose={() => setError(null)}
            withCloseButton
          >
            {error}
          </Alert>
        )}

        <Flex direction={{ base: "column", sm: "row" }} gap="xl">
          <Flex direction="column" gap="md" style={{ flex: 1 }}>
            <TextInput
              label="ID Instance"
              placeholder="idInstance"
              required
              {...credentialsForm.getInputProps("idInstance")}
            />
            <TextInput
              label="API Token Instance"
              placeholder="apiTokenInstance"
              type="password"
              required
              {...credentialsForm.getInputProps("apiTokenInstance")}
            />
            <Button onClick={getSettings}>Get Settings</Button>
            <Button onClick={getStateInstance}>Get State Instance</Button>

            <Divider my="md" />

            <TextInput
              label="Chat ID"
              placeholder="chatId"
              required
              {...messageForm.getInputProps("chatId")}
            />
            <Textarea
              label="Message"
              placeholder="message"
              required
              {...messageForm.getInputProps("message")}
            />
            <Button onClick={sendMessage}>Send Message</Button>

            <Divider my="md" />

            <TextInput
              label="Chat ID"
              placeholder="chatId"
              required
              {...fileForm.getInputProps("chatId")}
            />
            <TextInput
              label="File URL"
              placeholder="https://example.com/file.pdf"
              required
              {...fileForm.getInputProps("fileUrl")}
            />
            <Button onClick={sendFileByUrl}>Send File by URL</Button>
          </Flex>

          <div style={{ flex: 1 }} ref={resultsRef}>
            <Text size="sm" fw={500} mb="md">
              Ответ
            </Text>
            {response ? (
              <JsonTree
                data={response}
                defaultExpanded
                withCopyToClipboard
                withExpandAll
                showItemsCount
              />
            ) : (
              <Paper withBorder p="md" c="dimmed">
                <Text size="sm">
                  Сделайте API запрос, чтобы отобразить ответ.
                </Text>
              </Paper>
            )}
          </div>
        </Flex>
      </Container>
    </MantineProvider>
  );
}
