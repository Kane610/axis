/**
 * Installs an application from an uploaded package or the ACAP catalog, and
 * shows the device's architecture and supported SDKs while choosing one.
 */
import {
  fetchAcapInstallCandidates,
  fetchApplicationSdks,
  fetchArchitecture,
  installApplication,
  installCatalogApplication,
  type AcapCandidate,
  type Device,
} from "../data/devices";
import { compareApplicationVersions } from "../application-versions";
import { observeFields } from "../controllers/observe-fields";
import type { ApplicationsController } from "./applications";

export class ApplicationInstallationController {
  open = false;
  file: File | null = null;
  error = "";
  dragging = false;
  candidates: AcapCandidate[] | null = null;
  candidatesLoading = false;
  candidatesError = "";
  appsExpanded = false;
  expandedApp = "";
  candidatesExpanded = false;
  candidate: AcapCandidate | null = null;
  detail: AcapCandidate | null = null;
  candidatesRequest = 0;
  architecture = "";
  sdks = "";
  architectureRequest = 0;

  constructor(private readonly applications: ApplicationsController) {
    observeFields(
      this,
      [
        "open",
        "file",
        "error",
        "dragging",
        "candidates",
        "candidatesLoading",
        "candidatesError",
        "appsExpanded",
        "expandedApp",
        "candidatesExpanded",
        "candidate",
        "detail",
        "architecture",
        "sdks",
      ],
      () => applications.host.requestUpdate(),
    );
  }

  async loadArchitecture(serial: string): Promise<void> {
    const request = ++this.architectureRequest;
    this.architecture = "Loading…";
    try {
      const architecture = await fetchArchitecture(
        this.applications.host.connection,
        serial,
      );
      if (
        request === this.architectureRequest &&
        this.applications.applicationsOpen
      )
        this.architecture = architecture;
    } catch (error) {
      if (
        request === this.architectureRequest &&
        this.applications.applicationsOpen
      )
        this.architecture = `Unavailable: ${(error as Error).message}`;
    }
  }

  async loadSdks(serial: string): Promise<void> {
    const request = ++this.applications.applicationInfoRequest;
    this.sdks = "Loading…";
    try {
      const sdks = await fetchApplicationSdks(
        this.applications.host.connection,
        serial,
      );
      if (request === this.applications.applicationInfoRequest && this.open)
        this.sdks = sdks.length ? sdks.join(", ") : "None reported";
    } catch (error) {
      if (request === this.applications.applicationInfoRequest && this.open)
        this.sdks = `Unavailable: ${(error as Error).message}`;
    }
  }

  async loadCandidates(serial: string): Promise<void> {
    this.detail = null;
    const request = ++this.candidatesRequest;
    this.candidatesLoading = true;
    this.candidates = null;
    this.candidatesError = "";
    this.candidate = null;
    try {
      const catalog = await this.applications.host.connection.callWS(
        "acap/catalog",
        {},
      );
      if (catalog.error) throw new Error(catalog.error);
      const candidates =
        catalog.folder && catalog.packages.length
          ? await fetchAcapInstallCandidates(
              this.applications.host.connection,
              serial,
            )
          : [];
      if (
        request === this.candidatesRequest &&
        this.open &&
        this.applications.host.state.selected === serial
      ) {
        this.candidates = [...candidates].sort((a, b) =>
          compareApplicationVersions(a.package.version, b.package.version),
        );
        if (catalog.errors.length)
          this.candidatesError =
            "Some packages could not be inspected. Check Server settings.";
      }
    } catch (error) {
      if (request === this.candidatesRequest && this.open)
        this.candidatesError = (error as Error).message;
    } finally {
      if (request === this.candidatesRequest) this.candidatesLoading = false;
    }
  }

  show(serial: string): void {
    this.applications.applicationMessage = "";
    this.error = "";
    this.open = true;
    this.appsExpanded = false;
    this.expandedApp = "";
    this.candidatesExpanded = false;
    void this.loadArchitecture(serial);
    void this.loadSdks(serial);
    void this.loadCandidates(serial);
  }

  close(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.applications.applicationPending) return;
    this.detail = null;
    ++this.architectureRequest;
    ++this.applications.applicationInfoRequest;
    this.open = false;
    this.file = null;
    ++this.candidatesRequest;
    this.candidates = null;
    this.candidatesLoading = false;
    this.candidatesError = "";
    this.candidate = null;
    this.error = "";
    this.dragging = false;
    void this.applications.host
      .updateComplete()
      .then(() =>
        this.applications.host
          .root()
          .querySelector<HTMLElement>(".installation-trigger")
          ?.focus(),
      );
  }

  selectFile(files: FileList | null): void {
    if (!files || files.length === 0 || this.applications.applicationPending)
      return;
    this.file = null;
    this.candidate = null;
    this.error = "";
    if (files.length !== 1) {
      this.error = "Choose one application package.";
      return;
    }
    const file = files[0];
    if (
      !file.name.toLowerCase().endsWith(".eap") ||
      file.size === 0 ||
      file.size > 1024 * 1024 * 1024
    ) {
      this.error = "Choose a non-empty .eap file up to 1024 MB (1 GiB).";
      return;
    }
    this.file = file;
  }

  async apply(device: Device): Promise<void> {
    const file = this.file;
    const candidate = this.candidate;
    const before = this.applications.applications ?? [];
    if (
      (!file && !candidate) ||
      this.applications.applicationPending ||
      this.applications.host.state.status !== "connected"
    )
      return;
    this.applications.applicationPending = true;
    this.applications.applicationMessage = "";
    this.error = "";
    try {
      if (candidate)
        await installCatalogApplication(
          this.applications.host.connection,
          device.serial,
          candidate,
        );
      else if (file)
        await installApplication(
          this.applications.host.connection,
          device.serial,
          file,
        );
      this.open = false;
      this.file = null;
      this.candidate = null;
      ++this.candidatesRequest;
      await this.applications.verifyApplicationWrite(
        device,
        "Installed",
        candidate,
        before,
      );
    } catch (error) {
      this.file = null;
      this.candidate = null;
      this.applications.applicationFailed = true;
      this.applications.applicationMessage = (error as Error).message;
      this.error = (error as Error).message;
      this.applications.applications = null;
      this.applications.invalidateDeviceViews(device.serial);
    } finally {
      this.applications.applicationPending = false;
      if (!this.open)
        void this.applications.host
          .updateComplete()
          .then(() =>
            this.applications.host
              .root()
              .querySelector<HTMLElement>(".installation-trigger")
              ?.focus(),
          );
    }
  }
}
