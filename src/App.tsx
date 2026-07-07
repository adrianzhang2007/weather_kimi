import { Hero } from "@/sections/Hero"
import { Hotlist } from "@/sections/Hotlist"
import { Footer } from "@/sections/Footer"

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <Hero />
        <Hotlist />
      </main>
      <Footer />
    </div>
  )
}

export default App
