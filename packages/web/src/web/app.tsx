import { Route, Switch } from "wouter";
import Home from "@/pages/Home";
import Diagnose from "@/pages/Diagnose";
import QuickRef from "@/pages/QuickRef";
import Pricing from "@/pages/Pricing";
import SignIn from "@/pages/sign-in";
import SignUp from "@/pages/sign-up";
import History from "@/pages/History";
import Admin from "@/pages/Admin";
import "./styles.css";

export default function App() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/diagnose" component={Diagnose} />
      <Route path="/quickref" component={QuickRef} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/sign-in" component={SignIn} />
      <Route path="/sign-up" component={SignUp} />
      <Route path="/history" component={History} />
      <Route path="/admin" component={Admin} />
    </Switch>
  );
}
