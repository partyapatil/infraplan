import {
  Construction,
  Droplets,
  Network,
  ReceiptText,
  Check,
} from "lucide-react";

export default function ToolBox() {
  const products = [
    {
      icon: Network,
      name: "Aquaentra Network",
      tagline: "Drinking Water Network Planning, Design & Modelling",
      description:
        "Design, analyse, simulate, and optimize water distribution networks — for both new infrastructure development and the improvement of existing systems.",
      features: [
        "Drinking water network planning and design",
        "Hydraulic modelling and simulation",
        "Network performance analysis",
        "Scenario simulation and evaluation",
        "Network optimization",
        "Support for infrastructure expansion and upgrades",
        "Analysis of existing water distribution systems",
      ],
    },
    {
      icon: ReceiptText,
      name: "Aquaentra Billing",
      tagline: "Water Billing & Revenue Management System",
      description:
        "A comprehensive water tax and billing management system that automates billing operations, reduces manual work, and gives organizations clear visibility into revenue.",
      features: [
        "Consumer and connection management",
        "Billing cycle management",
        "Customizable tariff configuration",
        "Meter tracking and reading management",
        "Zone-based management",
        "Flat and meter-based billing",
        "Bill generation and regeneration",
        "Online payment support",
        "Email and SMS alerts",
        "Payment and collection tracking",
        "Outstanding dues management",
        "Billing and revenue reports",
      ],
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      {/* Background accents */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-32 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />
        <div className="absolute -right-24 top-40 h-96 w-96 rounded-full bg-cyan-200/50 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-sky-100 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24">
        {/* Hero */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/70 px-4 py-1.5 text-xs font-medium text-blue-700 backdrop-blur">
            <Construction size={14} />
            Coming Soon
          </div>

          <div className="mt-6 flex items-center justify-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
              <Droplets size={28} />
            </span>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Aquaentra
            </h1>
          </div>

          <p className="mt-4 text-lg font-medium text-slate-700">
            Web-Based SaaS Platform for Planning, Modelling &amp; Managing Water
            Infrastructure
          </p>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            A digital platform designed to optimize drinking water supply systems
            through hydraulic modelling, demand forecasting, billing support, and
            infrastructure monitoring — helping municipalities, utilities, and
            engineering professionals improve decision-making, operational
            efficiency, and the overall performance of drinking water systems.
          </p>
        </div>

        {/* Product cards */}
        <div className="mt-16">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold tracking-tight">What&apos;s coming</h2>
            <p className="mt-2 text-sm text-slate-500">
              Two specialized solutions — one for technical infrastructure
              management, one for water billing operations.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {products.map((product) => {
              const Icon = product.icon;
              return (
                <div
                  key={product.name}
                  className="rounded-2xl border border-slate-200 bg-white/80 p-6 backdrop-blur transition hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/60"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Icon size={20} />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-500">{product.tagline}</p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    {product.description}
                  </p>

                  <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                    {product.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-sm text-slate-600"
                      >
                        <Check
                          size={16}
                          className="mt-0.5 shrink-0 text-blue-500"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer note */}
        <div className="mt-16 flex flex-col items-center gap-2 text-center">
          <div className="flex items-center gap-2 text-slate-400">
            <Construction size={16} />
            <span className="text-xs font-medium">
              This feature is currently under development.
            </span>
          </div>
          <p className="text-xs text-slate-400">
            © Aquaentra — Drinking Water Infrastructure Platform
          </p>
        </div>
      </div>
    </div>
  );
}