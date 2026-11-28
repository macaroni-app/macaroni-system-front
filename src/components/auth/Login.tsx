// libs
import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useLocation } from "react-router-dom";

// schema
import { userSchema } from "./userSchema";

// types
import { Credentials } from "../../services/types";
import { IUserContext } from "../../context/types";

// services
import { finishPendingRefresh } from "../../services/session";
import loginService from "../../services/login";

// custom hooks
import { useAuthContext } from "../../hooks/useAuthContext";

import {
  Button, FormControl, FormErrorMessage, FormLabel, IconButton, Input, InputGroup, InputRightElement,
} from "@chakra-ui/react";
import "./Login.css";
import { jwtDecode } from "jwt-decode";
import { ArrowForwardIcon, ViewIcon, ViewOffIcon } from "@chakra-ui/icons";

import { useMessage } from "../../hooks/useMessage";
import { AlertColorScheme, AlertStatus } from "../../utils/enums";

// import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons"

interface UserPayload {
  email: string;
  exp: number;
  firstName: string;
  iat: number;
  id: string;
  lastName: string;
  role: number;
}

const Login = (): JSX.Element => {
  const navigate = useNavigate();

  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  const { setAuth } = useAuthContext() as IUserContext;

  const [show, setShow] = useState(false);
  const handleClick = () => setShow(!show);

  const {
    register,
    formState: { errors, isSubmitting },
    handleSubmit,
  } = useForm<Credentials>({
    resolver: zodResolver(userSchema),
    mode: "onBlur",
  });

  const { showMessage } = useMessage();

  const onSubmit: SubmitHandler<Credentials> = async (credentials) => {
    try {
      await finishPendingRefresh();
      const response = await loginService.login({ ...credentials });
      const accessToken = response?.data?.accessToken;

      const decoded = jwtDecode(accessToken) as UserPayload;

      const role = decoded?.role;

      setAuth({
        accessToken,
        role,
        firstName: decoded.firstName,
        lastName: decoded.lastName,
        id: decoded.id,
      });
      navigate(from, { replace: true });
    } catch (error: any) {
      if (!error?.response) {
        showMessage(
          "Error del servidor",
          AlertStatus.Error,
          AlertColorScheme.Red,
        );
      } else if (error?.response?.status === 400) {
        showMessage(
          "Campos incompletos",
          AlertStatus.Error,
          AlertColorScheme.Red,
        );
      } else if (
        error.response?.status === 401 ||
        error.response?.status === 404
      ) {
        showMessage(
          "Credenciales incorrectas",
          AlertStatus.Error,
          AlertColorScheme.Red,
        );
      } else {
        showMessage(
          "Falló el inicio de sesión",
          AlertStatus.Error,
          AlertColorScheme.Red,
        );
      }
    }
  };

  return (
    <main className="login-screen">
      <div className="login-brand">
        <span className="login-wordmark"><b aria-hidden="true">M</b> Macaroni</span>
      </div>
      <section className="login-access" aria-labelledby="login-title">
        <form onSubmit={handleSubmit(onSubmit)}>
          <h1 id="login-title">Ingresá a tu cuenta</h1>
          <FormControl isInvalid={!!errors.email}>
            <FormLabel htmlFor="email">Correo electrónico</FormLabel>
            <Input id="email" type="email" autoComplete="username" placeholder="nombre@ejemplo.com"
              {...register("email")} />
            <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
          </FormControl>
          <FormControl isInvalid={!!errors.password}>
            <FormLabel htmlFor="password">Contraseña</FormLabel>
            <InputGroup>
              <Input id="password" type={show ? "text" : "password"} autoComplete="current-password"
                placeholder="Ingresá tu contraseña" paddingRight="3rem" {...register("password")} />
              <InputRightElement h="100%" w="2.75rem">
                <IconButton type="button" variant="ghost" color="inherit" size="sm"
                  icon={show ? <ViewOffIcon /> : <ViewIcon />} onClick={handleClick}
                  aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={show} />
              </InputRightElement>
            </InputGroup>
            <FormErrorMessage>{errors.password?.message}</FormErrorMessage>
          </FormControl>
          <Button type="submit" isLoading={isSubmitting} loadingText="Ingresando"
            bg="#c9a8ff" color="#21142e" _hover={{ bg: "#d8bfff" }} rightIcon={<ArrowForwardIcon />}>
            Ingresar
          </Button>
        </form>
      </section>
    </main>
  );
};

export default Login;
