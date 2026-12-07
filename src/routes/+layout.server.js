export const load = async ({ fetch }) => {
	const response = await fetch('/api/portfolio');
	const data = await response.json();
	return { data };
};
