import { Container } from "@/components/ui/container";
import { SignInCard } from "@/features/auth/components/sign-in-card";

export default function SignInPage() {
  return (
    <Container className="py-16 sm:py-24">
      <SignInCard />
    </Container>
  );
}
