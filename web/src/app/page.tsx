import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen, Users, Library } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center">
      <header
        className="relative text-center py-12 md:py-16 w-full bg-cover bg-center"
        style={{ backgroundImage: "url('/bg.jpg')" }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        <div className="relative z-10">
          <h1 className="text-5xl md:text-6xl font-bold text-white">
            Welcome to BeyondBook
          </h1>
          <p className="mt-4 text-lg md:text-xl text-gray-200 max-w-2xl mx-auto">
            Discover new books, connect with authors, join vibrant book clubs,
            and track your reading journey all in one place.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/books" passHref>
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Explore Books
              </Button>
            </Link>
            <Link href="/register" passHref>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-black hover:bg-white hover:text-slate-900 transition-colors duration-300"
              >
                Join Now
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="w-full py-12 md:py-16 px-4 md:px-6">
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<BookOpen className="h-10 w-10 text-accent" />}
            title="Vast Book Catalog"
            description="Explore a diverse collection of books across all genres. Find your next favorite read."
            link="/books"
            linkText="Browse Catalog"
          />
          <FeatureCard
            icon={<Users className="h-10 w-10 text-accent" />}
            title="Engaging Book Clubs"
            description="Join or create book clubs to discuss literature with like-minded readers."
            link="/clubs"
            linkText="Find a Club"
          />
          <FeatureCard
            icon={<Library className="h-10 w-10 text-accent" />}
            title="Author Insights"
            description="Learn more about your favorite authors and discover new ones."
            link="/authors"
            linkText="Meet Authors"
          />
        </div>
      </section>

      <section className="w-full py-12 md:py-16 px-4 md:px-6">
        <Card className="shadow-xl overflow-hidden">
          <div className="md:flex">
            <div className="md:w-1/2 flex items-center justify-center">
              <div className="w-full" style={{ height: "400px" }}>
                <Image
                  src="/bg2.jpg"
                  alt="Reading community"
                  data-ai-hint="reading community"
                  width={800}
                  height={400}
                  className="object-cover w-full h-full rounded"
                  style={{ objectPosition: "center" }}
                />
              </div>
            </div>
            <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
              <h2 className="text-3xl font-semibold text-primary mb-4">
                Track Your Progress
              </h2>
              <p className="text-muted-foreground mb-6">
                Never lose your spot again. BeyondBook helps you keep track of
                your reading progress, set goals, and celebrate your literary
                achievements.
              </p>
              <Link href="/profile" passHref>
                <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  Start Tracking
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  link: string;
  linkText: string;
}

function FeatureCard({
  icon,
  title,
  description,
  link,
  linkText,
}: FeatureCardProps) {
  return (
    <Card className="text-center shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="items-center">
        <div className="p-4 bg-accent/10 rounded-full mb-4">{icon}</div>
        <CardTitle className="text-2xl text-primary">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-base">{description}</CardDescription>
      </CardContent>
      <div className="p-6 pt-0">
        <Link href={link} passHref>
          <Button variant="link" className="text-accent font-semibold">
            {linkText} &rarr;
          </Button>
        </Link>
      </div>
    </Card>
  );
}
