import LoginForm from "@/app/login/LoginForm";

interface LoginPageProps {
  searchParams: Promise<{
    registered?: string;
    expired?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <LoginForm
      registered={params.registered === "true"}
      expired={params.expired === "true"}
    />
  );
}
