"use client";

import { useState, useEffect, useCallback } from "react";
import { ICON_SIZE } from "@/constants/iconSizes";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/ui/icon";
import { Win95StatusBar, Win95AddressBar, Win95Button } from "../ui";
import { githubService } from "@/services/githubService";
import type { GithubProfileType, GithubRepoType } from "@/services/githubService";
import { LANG_COLORS } from "@/constants/github";
import { profile } from "@/constants/profile";

// ── GitHub API ──
const GITHUB_USERNAME = profile.github.username;
const REPO_COUNT = 6;
const GITHUB_PROFILE_URL = profile.github.url;

type FetchStateType = "idle" | "loading" | "success" | "error";

export default function GithubWindow() {
  const [fetchState, setFetchState] = useState<FetchStateType>("idle");
  const [profile, setProfile] = useState<GithubProfileType | null>(null);
  const [repos, setRepos] = useState<GithubRepoType[]>([]);

  const fetchData = useCallback(async () => {
    setFetchState("loading");
    try {
      const [profileData, reposData] = await Promise.all([
        githubService.getProfile(GITHUB_USERNAME),
        githubService.getRepos(GITHUB_USERNAME, REPO_COUNT),
      ]);

      setProfile(profileData);
      setRepos(reposData);
      setFetchState("success");
    } catch {
      setFetchState("error");
    }
  }, []);

  useEffect(function fetchGithubData() {
    fetchData();
  }, [fetchData]);

  return (
    <div className="flex flex-col h-full text-system-body">
      {/* Navigation bar */}
      <Win95AddressBar
        url={`https://github.com/${GITHUB_USERNAME}`}
        showNavButtons
        onRefresh={fetchData}
        actionHref={GITHUB_PROFILE_URL}
      />

      {/* Content area */}
      <div className="flex-1 overflow-y-auto bg-gray-300 win95-sunken">
        {fetchState === "loading" && (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <Icon.Explorer100 aria-hidden="true" width={ICON_SIZE.LARGE} height={ICON_SIZE.LARGE} className="animate-pulse" />
            <p className="text-system-body text-gray-700">불러오는 중...</p>
          </div>
        )}

        {fetchState === "error" && (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <Icon.Warning aria-hidden="true" width={ICON_SIZE.LARGE} height={ICON_SIZE.LARGE} />
            <p className="text-system-body text-red-900">데이터를 불러오지 못했습니다.</p>
            <Win95Button size="lg" onClick={fetchData}>
              다시 시도
            </Win95Button>
          </div>
        )}

        {fetchState === "success" && profile && (
          <div className="p-3 space-y-3">
            {/* Profile section */}
            <fieldset className="win95-raised p-2">
              <legend className="px-1 text-system-caption font-bold">프로필</legend>
              <div className="flex gap-2 items-center">
                {/* Avatar */}
                <div className="win95-raised shrink-0 overflow-hidden bg-gray-500" style={{ width: ICON_SIZE.EXTRA_LARGE, height: ICON_SIZE.EXTRA_LARGE }}>
                  <Image
                    src={profile.avatar_url}
                    alt={profile.login}
                    width={ICON_SIZE.EXTRA_LARGE}
                    height={ICON_SIZE.EXTRA_LARGE}
                    className="object-cover w-full h-full"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-system-body leading-tight truncate">{profile.name}</p>
                  <p className="text-system-caption text-blue-900 font-bold truncate">@{profile.login}</p>
                  {profile.bio && (
                    <p className="text-system-caption text-gray-700 leading-snug line-clamp-1">{profile.bio}</p>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="flex gap-1 mt-1">
                {[
                  { label: "Repos", value: profile.public_repos },
                  { label: "Followers", value: profile.followers },
                  { label: "Following", value: profile.following },
                ].map(({ label, value }) => (
                  <div key={label} className="flex-1 win95-sunken bg-white px-1.5 py-0.5 text-system-caption text-center">
                    <span className="font-bold">{value}</span> {label}
                  </div>
                ))}
              </div>
            </fieldset>

            {/* Recent repos */}
            <div>
              <p className="text-system-caption font-bold text-blue-900 border-b-2 border-blue-900 pb-0.5 mb-2">
                최근 저장소
              </p>
              <div className="space-y-2">
                {repos.map((repo) => (
                  <Link
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    className="block win95-raised p-2 active:win95-sunken"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-blue-900 text-system-body font-bold truncate">{repo.name}</p>
                      <div className="flex items-center gap-2 text-system-caption text-gray-700 shrink-0">
                        {repo.stargazers_count > 0 && <span>★ {repo.stargazers_count}</span>}
                        {repo.forks_count > 0 && <span>Forks {repo.forks_count}</span>}
                      </div>
                    </div>
                    {repo.description && (
                      <p className="text-system-caption text-gray-700 mt-0.5 leading-snug line-clamp-2">
                        {repo.description}
                      </p>
                    )}
                    {repo.language && (
                      <div className="flex items-center gap-1 mt-1">
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block flex-shrink-0"
                          style={{
                            backgroundColor: LANG_COLORS[repo.language] ?? "#808080",
                          }}
                        />
                        <span className="text-system-caption text-gray-700">{repo.language}</span>
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="text-center pt-2 border-t-2 border-gray-500">
              <Win95Button href={GITHUB_PROFILE_URL} target="_blank" rel="noopener noreferrer" size="lg">
                  <Icon.Explorer100 aria-hidden="true" width={ICON_SIZE.SMALL} height={ICON_SIZE.SMALL} className="inline mr-1" />
                  GitHub에서 열기
                </Win95Button>
            </div>
          </div>
        )}
      </div>

      <Win95StatusBar>
        <span>{fetchState === "loading" ? "불러오는 중..." : fetchState === "error" ? "연결 실패" : "완료"}</span>
        <span className="flex items-center gap-1">
          <Icon.Explorer100 aria-hidden="true" width={ICON_SIZE.SMALL} height={ICON_SIZE.SMALL} />
          GitHub
        </span>
      </Win95StatusBar>
    </div>
  );
}
