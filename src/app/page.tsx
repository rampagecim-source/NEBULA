import { NebulaExperience } from "@/components/NebulaExperience";

export default function Home() {
  return (
    <>
      <NebulaExperience />
      <noscript>
        <div
          style={{
            position: "fixed",
            inset: 0,
            display: "grid",
            placeItems: "center",
            background: "#04030b",
            color: "#eae8ff",
            fontFamily: "system-ui, sans-serif",
            padding: 24,
            textAlign: "center",
          }}
        >
          NEBULA is a real-time 3D experience and needs JavaScript enabled.
        </div>
      </noscript>
    </>
  );
}
