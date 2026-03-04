import React from "react";
import companyLogo from "../assets/favicon.png";

function Login() {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

  };

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar bg-white border-bottom">
        <div className="container">
          <a className="navbar-brand d-flex align-items-center gap-2 m-0" href="#">
            <img
              src={companyLogo}
              alt="Company Directory Database"
              width={28}
              height={28}
              style={{ objectFit: "contain" }}
            />
            <span className="fw-semibold">Company Directory Database</span>
          </a>
        </div>
      </nav>

      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-10 col-md-7 col-lg-5 col-xl-4">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4 p-md-5">
                <h1 className="h3 fw-bold mb-2">Welcome back</h1>
                <p className="text-secondary mb-4">Please enter your details</p>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold" htmlFor="username">
                      Email address
                    </label>
                    <input
                      id="username"
                      name="username"
                      type="text"
                      className="form-control form-control-lg"
                      placeholder="Username or email..."
                      autoComplete="username"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold" htmlFor="password">
                      Password
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      className="form-control form-control-lg"
                      placeholder="Password..."
                      autoComplete="current-password"
                      required
                    />
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="remember" />
                      <label className="form-check-label" htmlFor="remember">
                        Remember for 30 days
                      </label>
                    </div>

                    <a className="link-primary text-decoration-none" href="#">
                      Forgot password
                    </a>
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg w-100">
                    Sign in
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-lg w-100 mt-3 d-flex align-items-center justify-content-center gap-2"
                  >
                    <img
                      src="https://www.svgrepo.com/show/475656/google-color.svg"
                      alt=""
                      width={18}
                      height={18}
                    />
                    Sign in with Google
                  </button>

     
              
                </form>
              </div>
            </div>

            <footer className="text-center text-secondary small mt-4">
              &copy; {new Date().getFullYear()} Company Directory Database. All Rights Reserved
              <div>Victor Adams</div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
