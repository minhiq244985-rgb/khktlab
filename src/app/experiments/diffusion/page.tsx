import DiffusionPage from '@/experiments/diffusion-page';

export const dynamic = 'force-dynamic';

export default function Route() {
  return <DiffusionPage />;
}

export const metadata = {
  title: "Molecular Diffusion & Osmosis - Interactive Biology Lab",
  description: "Watch particles diffuse and undergo osmosis through a semipermeable cell membrane in 3D. Free virtual biology simulation.",
};
