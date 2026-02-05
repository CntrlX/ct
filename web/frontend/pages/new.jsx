import { useState, useCallback, useEffect } from "react";
import {
    Page,
    Card,
    Form,
    FormLayout,
    TextField,
    Select,
    Button,
    Layout,
    Stack,
    Banner,
    Text,
    Spinner,
} from "@shopify/polaris";
import { useAppBridge } from "@shopify/app-bridge-react";
import { useTranslation } from "react-i18next";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "react-query";

export default function TimerForm() {
    const { t } = useTranslation();
    const shopify = useAppBridge();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const timerId = searchParams.get("id");

    const [formState, setFormState] = useState({
        name: "",
        type: "FIXED", // FIXED, EVERGREEN
        targetType: "ALL",
        startDate: "",
        endDate: "",
        durationMinutes: "15",
        design: {
            heading: "Limited Time Offer!",
            backgroundColor: "#000000",
            textColor: "#ffffff",
            position: "top",
        },
    });

    const [intent, setIntent] = useState("");
    const [aiLoading, setAiLoading] = useState(false);

    // Fetch existing timer if editing
    const { data: existingTimer, isLoading: isLoadingTimer } = useQuery({
        queryKey: ["timer", timerId],
        queryFn: async () => {
            const res = await fetch(`/api/timers/${timerId}`);
            if (!res.ok) throw new Error("Failed to fetch");
            return res.json();
        },
        enabled: !!timerId,
        onSuccess: (data) => {
            // Format dates for input type="datetime-local" (YYYY-MM-DDTHH:mm)
            const formatInfo = (d) => d ? new Date(d).toISOString().slice(0, 16) : "";
            setFormState({
                ...data,
                startDate: formatInfo(data.startDate),
                endDate: formatInfo(data.endDate),
                durationMinutes: String(data.durationMinutes || "15"),
            });
        }
    });

    const handleSave = async () => {
        const method = timerId ? "PUT" : "POST";
        const url = timerId ? `/api/timers/${timerId}` : "/api/timers";

        const payload = { ...formState };
        // Convert duration to number
        if (payload.type === "EVERGREEN") {
            payload.durationMinutes = parseInt(payload.durationMinutes, 10);
        }

        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        if (res.ok) {
            shopify.toast.show(timerId ? "Timer updated" : "Timer created");
            navigate("/");
        } else {
            shopify.toast.show("Failed to save timer", { isError: true });
        }
    };

    const handleAiGenerate = async () => {
        if (!intent) return;
        setAiLoading(true);
        try {
            const res = await fetch("/api/ai/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ intent }),
            });
            const suggestion = await res.json();

            // Merge suggestion into form
            setFormState((prev) => ({
                ...prev,
                ...suggestion,
                // Ensure sub-objects are merged carefully if needed, but suggestion structure matches
                design: {
                    ...prev.design,
                    ...suggestion.design
                }
            }));

            // Determine dates if suggested (heuristic might return Date objects or strings)
            if (suggestion.startDate) {
                setFormState(prev => ({ ...prev, startDate: new Date(suggestion.startDate).toISOString().slice(0, 16) }));
            }
            if (suggestion.endDate) {
                setFormState(prev => ({ ...prev, endDate: new Date(suggestion.endDate).toISOString().slice(0, 16) }));
            }

            shopify.toast.show("Timer configuration generated!");
        } catch (e) {
            shopify.toast.show("Failed to generate", { isError: true });
        } finally {
            setAiLoading(false);
        }
    };

    const handleChange = (field, value) => {
        setFormState((prev) => ({ ...prev, [field]: value }));
    };

    const handleDesignChange = (field, value) => {
        setFormState((prev) => ({
            ...prev,
            design: { ...prev.design, [field]: value }
        }));
    };

    if (timerId && isLoadingTimer) return <Spinner />;

    return (
        <Page
            breadcrumbs={[{ content: "Timers", url: "/" }]}
            title={timerId ? "Edit Timer" : "Create Timer"}
        >
            <Layout>
                <Layout.Section>
                    <Card sectioned title="AI Assistant">
                        <Stack alignment="end">
                            <Stack.Item fill>
                                <TextField
                                    label="Describe your promotion"
                                    value={intent}
                                    onChange={setIntent}
                                    placeholder="e.g., Flash sale for Black Friday ending this weekend"
                                    autoComplete="off"
                                    helpText="Our AI will suggest the best timer settings for you."
                                />
                            </Stack.Item>
                            <Stack.Item>
                                <Button onClick={handleAiGenerate} loading={aiLoading} primary>Generate</Button>
                            </Stack.Item>
                        </Stack>
                    </Card>

                    <Card sectioned title="Configuration">
                        <Form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <FormLayout>
                                <TextField
                                    label="Timer Name"
                                    value={formState.name}
                                    onChange={(v) => handleChange("name", v)}
                                    autoComplete="off"
                                />
                                <Select
                                    label="Timer Type"
                                    options={[
                                        { label: "Fixed Date/Time", value: "FIXED" },
                                        { label: "Evergreen (Reset per user)", value: "EVERGREEN" },
                                    ]}
                                    value={formState.type}
                                    onChange={(v) => handleChange("type", v)}
                                />

                                {formState.type === "FIXED" && (
                                    <FormLayout.Group>
                                        <TextField
                                            label="Start Date/Time"
                                            type="datetime-local"
                                            value={formState.startDate}
                                            onChange={(v) => handleChange("startDate", v)}
                                            autoComplete="off"
                                        />
                                        <TextField
                                            label="End Date/Time"
                                            type="datetime-local"
                                            value={formState.endDate}
                                            onChange={(v) => handleChange("endDate", v)}
                                            autoComplete="off"
                                        />
                                    </FormLayout.Group>
                                )}

                                {formState.type === "EVERGREEN" && (
                                    <TextField
                                        label="Duration (minutes)"
                                        type="number"
                                        value={formState.durationMinutes}
                                        onChange={(v) => handleChange("durationMinutes", v)}
                                        autoComplete="off"
                                    />
                                )}

                                <Text variant="headingSm" as="h3">Design</Text>

                                <TextField
                                    label="Heading Text"
                                    value={formState.design.heading}
                                    onChange={(v) => handleDesignChange("heading", v)}
                                    autoComplete="off"
                                />

                                <FormLayout.Group>
                                    <TextField
                                        label="Background Color"
                                        value={formState.design.backgroundColor}
                                        onChange={(v) => handleDesignChange("backgroundColor", v)}
                                        autoComplete="off"
                                        prefix={<div style={{ width: 20, height: 20, backgroundColor: formState.design.backgroundColor, border: "1px solid #ccc" }}></div>}
                                    />
                                    <TextField
                                        label="Text Color"
                                        value={formState.design.textColor}
                                        onChange={(v) => handleDesignChange("textColor", v)}
                                        autoComplete="off"
                                        prefix={<div style={{ width: 20, height: 20, backgroundColor: formState.design.textColor, border: "1px solid #ccc" }}></div>}
                                    />
                                </FormLayout.Group>
                                <Select
                                    label="Position"
                                    options={[
                                        { label: "Top Bar (Sticky)", value: "top" },
                                        { label: "Bottom Bar (Sticky)", value: "bottom" },
                                        { label: "Inline (Standard)", value: "inline" },
                                    ]}
                                    value={formState.design.position}
                                    onChange={(v) => handleDesignChange("position", v)}
                                />

                                <Button submit primary>
                                    Save Timer
                                </Button>
                            </FormLayout>
                        </Form>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}
