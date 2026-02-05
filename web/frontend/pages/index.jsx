import {
  Page,
  Layout,
  Card,
  ResourceList,
  ResourceItem,
  Text,
  Badge,
  EmptyState,
  Button,
} from "@shopify/polaris";
import { useTranslation } from "react-i18next";
import { useQuery } from "react-query";
import { useNavigate } from "react-router-dom";
import { trophyImage } from "../assets"; // Using trophy as placeholder for now

export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { data: timers, isLoading } = useQuery({
    queryKey: ["timers"],
    queryFn: async () => {
      const response = await fetch("/api/timers");
      if (!response.ok) throw new Error("Failed to fetch timers");
      return response.json();
    },
  });

  const renderItem = (item) => {
    const { _id, name, type, isActive, impressions } = item;
    return (
      <ResourceItem
        id={_id}
        url={`/new?id=${_id}`} // Edit mode
        onClick={() => navigate(`/new?id=${_id}`)}
        accessibilityLabel={`View details for ${name}`}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <div>
            <Text variant="bodyMd" fontWeight="bold" as="h3">
              {name}
            </Text>
            <div>{type}</div>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Badge status={isActive ? "success" : "subdued"}>
              {isActive ? "Active" : "Inactive"}
            </Badge>
            <Text>Impressions: {impressions || 0}</Text>
          </div>
        </div>
      </ResourceItem>
    );
  };

  return (
    <Page
      title="Countdown Timers"
      primaryAction={{
        content: "Create Timer",
        onAction: () => navigate("/new"),
      }}
    >
      <Layout>
        <Layout.Section>
          <Card>
            {isLoading ? (
              <div style={{ padding: "20px", textAlign: "center" }}>Loading...</div>
            ) : timers && timers.length > 0 ? (
              <ResourceList
                resourceName={{ singular: "timer", plural: "timers" }}
                items={timers}
                renderItem={renderItem}
              />
            ) : (
              <EmptyState
                heading="Create your first countdown timer"
                action={{
                  content: 'Create Timer',
                  onAction: () => navigate("/new"),
                }}
                image={trophyImage}
              >
                <p>Drive urgency and increase conversions by adding a timer to your products.</p>
              </EmptyState>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
