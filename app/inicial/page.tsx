import type { Metadata } from "next";
import Image from "next/image";
import PostScroll from "../ui/post-scroll";
import EventsWidget from "../ui/eventsWidget";
import ProcessesWidget from "../ui/processesWidget";

export const metadata: Metadata = {
    title: "Página inicial",
};

export default function Home() {
  return (
    <div className="flex flex-col gap-4 p-2 sm:p-5 lg:flex-row">
      <div className="flex h-fit w-full min-w-0 flex-col sm:p-3 lg:w-2/3">
          {/*Componente dos posts*/}
          <PostScroll />
      </div>
      <div className="hidden h-fit w-full flex-col p-3 lg:flex lg:w-1/3">
        {/*Componente vagas novas*/}
        <EventsWidget/>
        {/*Componente vagas se encerrando*/}
        <ProcessesWidget/>
      </div>
    </div>
  );
}
