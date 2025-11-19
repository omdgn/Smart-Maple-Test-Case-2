/* eslint-disable @typescript-eslint/no-explicit-any */

// NEW - Event render component
export const RenderEventContent = ({ eventInfo }: any) => {
  return (
    <span className="event-pill">
      {eventInfo.event.title}
    </span>
  );
};
