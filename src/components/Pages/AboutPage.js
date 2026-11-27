import React from "react";
import { Box, Typography, Divider, Link, makeStyles } from "@material-ui/core";
import theme from "../../theme/theme";
import * as styles from "../../theme/commonStyles";
import picture from "./../../images/picture.jpg";

import SkillsPage from "./SkillsPage";

const AboutPage = () => {
  const useStyles = makeStyles({
    columnDiv: {
      ...styles.columnDiv,
    },
    mainDiv: {
      background: "linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)",
      padding: "4rem 0",
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
    },
    contentContainer: {
      [theme.breakpoints.down("xl")]: {
        width: "45%",
      },
      [theme.breakpoints.down("lg")]: {
        width: "50%",
      },
      [theme.breakpoints.down("md")]: {
        width: "60%",
      },
      [theme.breakpoints.down("sm")]: {
        width: "80%",
      },
      [theme.breakpoints.down("xs")]: {
        width: "90%",
      },
      margin: "0 auto",
      backgroundColor: "rgba(26, 26, 46, 0.9)",
      borderRadius: "20px",
      padding: "3rem",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
      backdropFilter: "blur(10px)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
    },
    headerText: {
      fontSize: "2.5rem",
      fontWeight: "700",
      marginBottom: "1rem",
      background: "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
      textAlign: "center",
    },
    divider: {
      background: "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
      height: "0.2rem",
      width: "12rem",
      margin: "0 auto 2rem",
      borderRadius: "2px",
    },
    bodyText: {
      fontSize: "1.1rem",
      color: "#e2e8f0",
      maxWidth: "100%",
      lineHeight: "1.8",
      marginBottom: "2rem",
      textAlign: "left",
    },
    link: {
      color: "#667eea",
      textDecoration: "none",
      fontWeight: "600",
      borderBottom: "2px solid transparent",
      transition: "all 0.3s ease",
      "&:hover": {
        color: "#764ba2",
        borderBottom: "2px solid #764ba2",
        cursor: "pointer",
      },
    },
    picture: {
      width: "280px",
      height: "280px",
      objectFit: "cover",
      borderRadius: "50%",
      margin: "2rem auto",
      display: "block",
      boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)",
      border: "4px solid rgba(255, 255, 255, 0.2)",
      transition: "all 0.3s ease",
      "&:hover": {
        transform: "scale(1.05)",
        boxShadow: "0 25px 50px rgba(0, 0, 0, 0.2)",
      },
      [theme.breakpoints.down("md")]: {
        width: "240px",
        height: "240px",
      },
      [theme.breakpoints.down("sm")]: {
        width: "200px",
        height: "200px",
      },
    },
  });
  const classes = useStyles();

  const scrollToContact = () => {
    const element = document.getElementById("Contact");
    element.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div>
      <Box className={classes.mainDiv} id="AboutMe">
        <Box className={`${classes.columnDiv} ${classes.contentContainer}`}>
          <Typography className={classes.headerText}>
            About Me
          </Typography>
          <Divider classes={{ root: classes.divider }} />

          <Box
            component="img"
            src={picture}
            alt="A picture of me"
            className={classes.picture}
          />

          <Typography className={classes.bodyText}>
            My name is <b>K Sai Anirudh</b>.<br /><br />
            Technical Product Manager who builds products people love. <b>5+ years</b> leading
            <b> 25+ projects</b> from concept to launch across fintech, healthcare, construction, edtech, sports, and chemical
            industries. Hands-on technical background enables direct collaboration with engineering on architecture decisions
            and complex implementations.<br /><br />

            <b>Flagship work:</b><br />
            • <b>Attendify (B2B SaaS)</b> — built from 0 to paying customers; scaled to <b>1,000+ users</b>,
            <b> 99.07% crash-free sessions</b>, and a patent-pending, privacy-first backend; drove iterative development through
            market research, user interviews, and customer validation.<br />
            • <b>25+ client products</b> — delivered with <b>99.9% uptime</b> and <b>95%+ SEO performance</b> scores; managed cross-functional
            teams of <b>2–20</b> while guiding technical architecture and contributing hands-on.<br /><br />

            <b>How I work:</b><br />
            • Discovery to delivery — clarify requirements, frame problems, and prioritize ruthlessly<br />
            • Data-driven execution — analytics, experimentation, KPI tracking, and iteration cadence<br />
            • Cross-functional leadership — align engineering, design, GTM, and stakeholders for outcomes<br />
            • Technical depth — pragmatic trade-offs across speed, quality, and technical debt<br />
            • Stakeholder management — maintain alignment from execs to clients throughout the lifecycle<br /><br />

            <b>Selected wins:</b><br />
            • Healthcare AI platform — HIPAA-compliant; processed <b>1M+ records</b> at <b>90% accuracy</b>,
            <b> &lt;5% false positives</b>, and <b>40% faster diagnostics</b><br />
            • EdTech PWA and Sports app — shipped in 3 months; PWA <b>95% best practices</b>, sports app <b>98.7% crash-free</b><br />
            • Trading automation — improved experimentation to reach <b>82% accuracy</b> and <b>100% work reduction</b><br />
            • Fintech loan system — drove <b>85% prediction accuracy</b> and <b>40% faster</b> loan processing<br /><br />

            I thrive in fast-moving, high-ambiguity environments where clarity and execution matter. If you’re looking to take a
            product from 0 to 1 or scale a proven solution, I can help drive it end-to-end.<br /><br />

            <Link onClick={scrollToContact} className={classes.link} underline="none">
              Let’s connect
            </Link>
            .
          </Typography>

        </Box>
      </Box>
      <SkillsPage />
    </div>
  );
};

export default AboutPage;
